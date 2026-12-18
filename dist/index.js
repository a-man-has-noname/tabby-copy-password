'use strict'
// Tabby plugin: right-click an SSH tab -> "Copy password".
// Plain CommonJS (no build step); uses Angular's decorator functions directly.
const { NgModule, Injectable } = require('@angular/core')
const { TabContextMenuItemProvider, PlatformService, NotificationsService } = require('tabby-core')
const { SSHTabComponent, PasswordStorageService } = require('tabby-ssh')

const CLEAR_AFTER_MS = 30000

// When the right-clicked tab is a split, act on the focused (or only) SSH pane.
function resolveSSHTab (tab) {
    if (tab instanceof SSHTabComponent) {
        return tab
    }
    if (typeof tab.getAllTabs === 'function') {
        const focused = typeof tab.getFocusedTab === 'function' ? tab.getFocusedTab() : null
        if (focused instanceof SSHTabComponent) {
            return focused
        }
        const ssh = tab.getAllTabs().filter(t => t instanceof SSHTabComponent)
        if (ssh.length === 1) {
            return ssh[0]
        }
    }
    return null
}

class CopyPasswordContextMenu extends TabContextMenuItemProvider {
    constructor (platform, notifications, passwordStorage) {
        super()
        this.platform = platform
        this.notifications = notifications
        this.passwordStorage = passwordStorage
        this.weight = 11
        this.clearTimer = null
    }

    async getItems (tab) {
        const sshTab = resolveSSHTab(tab)
        if (!sshTab) {
            return []
        }
        return [{
            label: 'Copy password',
            click: () => this.copy(sshTab),
        }]
    }

    async copy (sshTab) {
        try {
            const profile = sshTab.profile
            const username = sshTab.sshSession?.authUsername || profile.options?.user
            // Password typed into the profile itself, otherwise the vault / keychain entry.
            const password = profile.options?.password
                || await this.passwordStorage.loadPassword(profile, username)
            if (!password) {
                this.notifications.error('No saved password for this session')
                return
            }
            this.platform.setClipboard({ text: password })
            this.notifications.info(`Password for ${username || profile.name} copied (clears in ${CLEAR_AFTER_MS / 1000}s)`)
            clearTimeout(this.clearTimer)
            this.clearTimer = setTimeout(() => {
                // Only clear if the clipboard still holds the password.
                if (this.platform.readClipboard() === password) {
                    this.platform.setClipboard({ text: '' })
                }
            }, CLEAR_AFTER_MS)
        } catch (e) {
            this.notifications.error('Could not copy password', String(e?.message ?? e))
        }
    }
}
CopyPasswordContextMenu.ctorParameters = () => [
    { type: PlatformService },
    { type: NotificationsService },
    { type: PasswordStorageService },
]
Injectable()(CopyPasswordContextMenu)

class CopyPasswordModule {}
NgModule({
    providers: [
        { provide: TabContextMenuItemProvider, useClass: CopyPasswordContextMenu, multi: true },
    ],
})(CopyPasswordModule)

exports.default = CopyPasswordModule
