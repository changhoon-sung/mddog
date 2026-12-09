-- lazy.nvim runs this after it installs or updates the plugin: download the mdd of the plugin's commit.
local dir = vim.fn.fnamemodify(debug.getinfo(1, 'S').source:sub(2), ':p:h')
local path, why = dofile(dir .. '/lua/mddog/install.lua').install()
if not path then
  error('mddog: ' .. why, 0)
end
