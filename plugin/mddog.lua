-- mddog: the Markdown viewer in a Neovim window. Needs Neovim 0.12. It downloads its own mdd.
if vim.g.loaded_mddog or vim.fn.has('nvim-0.12') == 0 then
  return
end
vim.g.loaded_mddog = true

require('mddog')._init()

vim.api.nvim_create_user_command('Mddog', function(o)
  local m = require('mddog')
  local what = o.fargs[1] or 'toggle'
  if what == 'open' then
    m.open()
  elseif what == 'close' then
    m.close()
  elseif what == 'toggle' then
    m.toggle()
  elseif what == 'install' then
    m.install()
  else
    vim.notify('Mddog: open, close, toggle or install', vim.log.levels.ERROR)
  end
end, {
  nargs = '?',
  complete = function()
    return { 'open', 'close', 'toggle', 'install' }
  end,
  desc = 'mddog preview: open, close, or toggle beside/alone',
})
