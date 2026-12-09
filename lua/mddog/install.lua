-- The mdd this plugin runs: a copy in the plugin's own directory, downloaded from the release whose tag points at
-- the plugin's commit. The plugin and mdd then match exactly, and an mdd on PATH is neither used nor replaced.

local M = {}

-- The plugin's directory: this file is lua/mddog/install.lua in it.
local root = vim.fn.fnamemodify(debug.getinfo(1, 'S').source:sub(2), ':p:h:h:h')

local function run(cmd)
  local ok, job = pcall(vim.system, cmd, { text = true })
  if not ok then
    return false, cmd[1] .. ' is not installed'
  end
  local r = job:wait()
  if r.code == 0 then
    return true, vim.trim(r.stdout or '')
  end
  local err = vim.trim(r.stderr or '')
  return false, err ~= '' and err or (cmd[1] .. ' exited with ' .. r.code)
end

local function dir_of(o)
  return o and o.root or root
end

-- Where the downloaded mdd is.
function M.path(o)
  return dir_of(o) .. '/bin/mdd'
end

-- The tarball's name, as a release names it.
local function tarball()
  local u = vim.uv.os_uname()
  local os = ({ Darwin = 'macos', Linux = 'linux' })[u.sysname]
  local arch = ({ arm64 = 'arm64', aarch64 = 'arm64', x86_64 = 'x86_64', amd64 = 'x86_64' })[u.machine]
  if not (os and arch) then
    return nil, 'there is no mdd build for ' .. u.sysname .. ' ' .. u.machine
  end
  return ('mdd-%s-%s.tar.gz'):format(os, arch)
end

-- The tags at the plugin's commit. A release of the repository has one.
local function tags(dir)
  local ok, out = run({ 'git', '-C', dir, 'tag', '--points-at', 'HEAD' })
  if not ok then
    return nil, 'the plugin directory is not a git checkout (' .. out .. ')'
  end
  return vim.split(out, '\n', { trimempty = true })
end

-- Where the repository the plugin came from keeps its releases.
local function release_url(dir)
  local ok, url = run({ 'git', '-C', dir, 'remote', 'get-url', 'origin' })
  if not ok then
    return nil
  end
  local repo = url:match('github%.com[:/](.-)/?$')
  if not repo then
    return nil
  end
  return 'https://github.com/' .. repo:gsub('%.git$', '') .. '/releases/download'
end

local function sha256(file)
  local ok, out = run({ 'shasum', '-a', '256', file })
  if not ok then
    ok, out = run({ 'sha256sum', file })
  end
  return ok and out:match('^(%x+)') or nil
end

local function installed_tag(dir)
  local f = io.open(dir .. '/bin/.tag')
  if not f then
    return nil
  end
  local tag = f:read('*l')
  f:close()
  return tag
end

-- Downloads mdd for the plugin's commit. Returns its path, or nil and why not.
-- `o.release_url` replaces the releases of the plugin's origin; `o.root` the plugin's directory.
function M.install(o)
  o = o or {}
  local dir = dir_of(o)
  local name, why = tarball()
  if not name then
    return nil, why
  end
  local at, err = tags(dir)
  if not at then
    return nil, err
  end
  if #at == 0 then
    local _, sha = run({ 'git', '-C', dir, 'rev-parse', '--short', 'HEAD' })
    return nil, ('no release is tagged at the plugin\'s commit (%s), so there is no mdd to download for it'):format(sha)
  end
  local base = o.release_url or release_url(dir)
  if not base then
    return nil, 'the plugin\'s origin is not a GitHub repository; set release_url'
  end
  local bin = dir .. '/bin'
  vim.fn.mkdir(bin, 'p')
  local tmp = bin .. '/' .. name
  local failed = {}
  for _, tag in ipairs(at) do
    local url = ('%s/%s/%s'):format(base, tag, name)
    local ok, msg = run({ 'curl', '-fsSL', '-o', tmp, url })
    if ok then
      local got, sum = run({ 'curl', '-fsSL', url .. '.sha256' })
      if not got then
        ok, msg = false, 'no checksum'
      elseif sum:match('^(%x+)') ~= sha256(tmp) then
        ok, msg = false, 'checksum mismatch'
      end
    end
    if ok then
      ok, msg = run({ 'tar', 'xzf', tmp, '-C', bin, 'mdd' })
    end
    os.remove(tmp)
    if ok then
      vim.uv.fs_chmod(bin .. '/mdd', 493) -- 0755
      local f = assert(io.open(bin .. '/.tag', 'w'))
      f:write(tag, '\n')
      f:close()
      return M.path(o), tag
    end
    failed[#failed + 1] = tag .. ': ' .. msg
  end
  return nil, ('could not download %s (%s)'):format(name, table.concat(failed, '; '))
end

-- The downloaded mdd if it is the one for the plugin's commit; downloads it otherwise.
function M.ready(o)
  local dir = dir_of(o)
  local have = installed_tag(dir)
  if have and vim.fn.executable(M.path(o)) == 1 then
    local at = tags(dir)
    if at and vim.list_contains(at, have) then
      return M.path(o), have
    end
  end
  return M.install(o)
end

return M
