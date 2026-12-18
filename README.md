# tabby-copy-password

A [Tabby](https://tabby.sh) terminal plugin that adds a **Copy password** item to the tab right-click menu for SSH sessions.

Handy when you're connected to a server and need to type the same password again, for example for `sudo`, `su`, or a database prompt, and don't want to dig through Tabby's settings to find it.

## Features

- Right-click an SSH tab and pick **Copy password**.
- Uses the password Tabby already has for that connection:
  1. the password stored in the profile itself, otherwise
  2. the password saved in Tabby's vault or the system keychain, for the user you're logged in as.
- Works on split tabs: it uses the focused SSH pane.
- Clears the clipboard after 30 seconds, but only if it still holds the password.
- Shows a notification when the password is copied, or an error if none is saved.
- Only appears on SSH tabs. Local shells, serial and telnet tabs are unaffected.

## Installation

### From Tabby's plugin manager

If the plugin is published on npm, open **Settings → Plugins**, search for `copy-password`, and click **Install**. Then restart Tabby.

### Manually from this repository

The plugin is plain JavaScript, so there's no build step.

1. Find Tabby's plugins folder:

   | OS | Path |
   |---|---|
   | Linux | `~/.config/tabby/plugins` |
   | macOS | `~/Library/Application Support/tabby/plugins` |
   | Windows | `%APPDATA%\tabby\plugins` |

2. Clone this repository into its `node_modules` folder:

   ```bash
   cd ~/.config/tabby/plugins
   mkdir -p node_modules
   git clone https://github.com/a-man-has-noname/tabby-copy-password.git node_modules/tabby-copy-password
   ```

3. So that Tabby's plugin manager doesn't remove it when you install other plugins, add it to `package.json` in the plugins folder:

   ```json
   {
     "dependencies": {
       "tabby-copy-password": "file:node_modules/tabby-copy-password"
     }
   }
   ```

4. Restart Tabby.

### Updating

```bash
cd ~/.config/tabby/plugins/node_modules/tabby-copy-password
git pull
```

Then restart Tabby.

### Uninstalling

Delete the `tabby-copy-password` folder from `node_modules`, remove its line from the plugins folder's `package.json`, and restart Tabby.

## Usage

1. Connect to an SSH profile that has a saved password.
2. Right-click the tab.
3. Click **Copy password**.
4. Paste it within 30 seconds.

If your Tabby vault is locked, Tabby asks for the vault passphrase first.

## Security notes

- The password is copied to the clipboard as plain text. Clipboard-history tools, such as those built into some desktops, or apps like CopyQ, Klipper or Windows clipboard history, may keep a copy even after the plugin clears the clipboard.
- The plugin only reads passwords that Tabby itself already stores. It doesn't save, send or log anything.
- It's a small single file, [`dist/index.js`](dist/index.js), so you can read the whole thing before installing.

## Compatibility

Tested against Tabby 1.0.238 on Linux. It uses only Tabby's public plugin API (`TabContextMenuItemProvider`, `PasswordStorageService`), so it should work on any recent Tabby 1.0.x on Linux, macOS and Windows.

## Troubleshooting

**The menu item doesn't appear.** Make sure you restarted Tabby, and that the tab is an SSH tab. Check that the folder is named exactly `tabby-copy-password`. Tabby only loads plugins whose folder name starts with `tabby-`. Look for errors in Tabby's log (`~/.config/tabby/log.txt` on Linux) or in **View → Toggle developer tools → Console**.

**"No saved password for this session".** The profile uses key or agent authentication, or the password was never saved. Connect once and tick **Remember** when Tabby asks for the password.

## Developing

Keep the repository anywhere you like and link it into Tabby's plugins folder, so that edits take effect after a restart:

```bash
ln -s ~/code/tabby-copy-password ~/.config/tabby/plugins/node_modules/tabby-copy-password
```

Add the `package.json` entry from the installation steps, pointing at the link. Errors show in **View → Toggle developer tools → Console**.

Issues and pull requests are welcome.

## How it works

The plugin registers a `TabContextMenuItemProvider`. When you right-click a tab, it checks whether the tab is an `SSHTabComponent`. If so, it adds the menu item. On click, it reads `profile.options.password`, or falls back to `PasswordStorageService.loadPassword(profile, username)`. That's the same lookup Tabby uses when connecting. The result goes to the clipboard through Tabby's `PlatformService`.

## License

[MIT](LICENSE)
