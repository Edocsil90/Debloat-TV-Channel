<p align="center"><img src="assets/icon.svg" width="112" alt="Debloat-TV Channel logo"></p>

<h1 align="center">Debloat-TV Channel</h1>

<p align="center"><b>The homebrew app installer and root service for <a href="https://github.com/Edocsil90/Debloat-TV">Debloat-TV</a>, security-hardened.</b></p>

<p align="center"><a href="#english">English</a> · <a href="#português">Português</a></p>

---

## English

Debloat-TV Channel runs on a **rooted LG webOS TV**. It installs and updates
homebrew apps from the [webosbrew.org](https://repo.webosbrew.org) catalog,
and its root service starts what a rooted TV needs at boot: SSH, startup
hooks (`/var/lib/webosbrew/init.d`, which Debloat-TV uses) and a failsafe mode
if a boot goes wrong.

It does **not** root the TV. Without root it still works as an app installer
through LG's Developer Mode: see [Using it without root](docs/DEVELOPER-MODE.md).

### What is different from Homebrew Channel

- **Root commands only for trusted callers.** The service's root methods
  answer this app, Debloat-TV, and the apps you list in
  `/var/lib/webosbrew/allowed-callers`, not every app on the TV.
- **Debloat-TV in the catalog.** It installs from the channel's own
  repository, from Debloat-TV's signed releases.
- **No passwordless root shell on the network.** On first boot, telnet is
  switched off and SSH on. Add your SSH key to
  `/home/root/.ssh/authorized_keys` and reboot; until then SSH accepts the
  default password `alpine`.
- **Its own catalog for its own updates.** The channel lists itself in
  [`repo/apps.json`](repo/apps.json), so "Update" installs this repository's
  latest release. Upstream's Homebrew Channel is hidden from the other
  catalogs, as installing it would replace this build.
- **Its own name and look.** The app id stays `org.webosbrew.hbchannel`,
  because rooting tools and the boot hooks look for it.

### Replacing the upstream Homebrew Channel

Rooting tools install the upstream Homebrew Channel. Because Debloat-TV
Channel keeps the same app id, installing it over the top replaces it cleanly.

First open a root shell on the TV from a computer that can reach it (on
Windows, Git Bash or PowerShell). The upstream channel starts with telnet on
and SSH off: switch on **SSH** in its settings and restart the TV, as the
setting is read at boot, then `ssh root@<tv-ip>`, with the password `alpine`.
A connection that times out means SSH is still off, or a firewall between the
computer's network and the TV's drops port 22.

Then, in that shell:

1. Install Debloat-TV Channel. The script downloads this repository's latest
   release, checks its sha256 and installs it in place of the upstream one:

    ```sh
    curl -L https://raw.githubusercontent.com/Edocsil90/Debloat-TV-Channel/main/tools/install.sh | sh -
    ```

2. Open **Debloat-TV Channel** on the TV once. It replaces the upstream
   startup script with its own, which switches telnet off and SSH on.
3. Restart the TV.
4. Add your SSH key and restart again, so SSH stops accepting the default
   password `alpine`. On the computer, make a key if there is none, and copy
   it to the TV:

    ```sh
    ssh-keygen -t ed25519
    cat ~/.ssh/id_ed25519.pub | ssh root@<tv-ip> 'mkdir -p /home/root/.ssh && cat >> /home/root/.ssh/authorized_keys && chmod 700 /home/root/.ssh && chmod 600 /home/root/.ssh/authorized_keys'
    ```

To check it worked, the app's title reads "Debloat-TV Channel", port 23
(telnet) is refused, `ssh root@<tv-ip>` logs in without a password, and
`ssh -o PubkeyAuthentication=no root@<tv-ip>` is refused.

If the app says the startup script "has been manually modified", copy it by
hand and restart:

```sh
cp /media/developer/apps/usr/palm/services/org.webosbrew.hbchannel.service/startup.sh /var/lib/webosbrew/startup.sh
```

> [!IMPORTANT]
> The install script and the channel's own catalog are read from this
> repository, so they work only once it is **public** and has a release.

> [!NOTE]
> Two bundled tools are out of date until the binaries are rebuilt (the
> "Build Binaries" workflow, with newer versions in `tools/build-binaries.sh`):
> - the SSH server, Dropbear 2022.83, is affected by the Terrapin attack
>   (CVE-2023-48795), which needs someone able to intercept your network
>   traffic; Dropbear 2024.84 or later fixes it;
> - rsync 3.2.7 is affected by the January 2025 rsync flaws (fixed in 3.4.0).
>   The worst of them needs an rsync daemon, which the channel never starts;
>   rsync here runs only over an authenticated SSH login.
>
> Until then, use SSH only on a network you trust.

> [!WARNING]
> **Status: early.** Tried on an LG G2 (OLED65G26LA, webOS 9.2.1), installed
> over Homebrew Channel 0.7.3, running Debloat-TV.

---

## Português

O Debloat-TV Channel corre numa **TV LG webOS com root**. Instala e atualiza
apps homebrew do catálogo [webosbrew.org](https://repo.webosbrew.org), e o seu
serviço root arranca o que uma TV com root precisa no arranque: SSH, scripts
de arranque (usados pelo Debloat-TV) e um modo de segurança se o arranque
correr mal. **Não faz root à TV.** Sem root funciona como instalador de apps
através do Modo de Programador da LG: ver [docs/DEVELOPER-MODE.md](docs/DEVELOPER-MODE.md).

Diferenças em relação ao Homebrew Channel:

- os comandos como root só respondem a esta app, ao Debloat-TV e às que
  listares em `/var/lib/webosbrew/allowed-callers`;
- o Debloat-TV aparece no catálogo do canal;
- o telnet sem password vem desligado e o SSH ligado; adiciona a tua chave SSH
  e reinicia;
- nome e aspeto próprios, com o mesmo ID interno, para continuar compatível.

**Substituir o Homebrew original:** as ferramentas de root instalam o Homebrew
Channel original. Como o ID é o mesmo, o Debloat-TV Channel instala-se por
cima e substitui-o.

Primeiro, abre uma shell na TV a partir do computador (no Windows, Git Bash ou
PowerShell): no Homebrew original liga o **SSH** nas definições, reinicia a TV
e corre `ssh root@<ip-da-tv>` (password `alpine`). Se der *timed out*, o SSH
ainda está desligado ou uma firewall entre as redes bloqueia a porta 22.
Depois, nessa shell:

1. Instala o Debloat-TV Channel:

    ```sh
    curl -L https://raw.githubusercontent.com/Edocsil90/Debloat-TV-Channel/main/tools/install.sh | sh -
    ```

2. Abre o **Debloat-TV Channel** na TV uma vez. Ele troca o script de
   arranque pelo seu, que desliga o telnet e liga o SSH.
3. Reinicia a TV.
4. Adiciona a chave SSH do teu computador (os comandos `ssh-keygen` e `cat …`
   da secção em inglês) e reinicia de novo, para o SSH deixar de aceitar a
   password `alpine`.

Se a app disser que o script de arranque "has been manually modified",
copia-o à mão com o comando `cp` da secção em inglês e reinicia.

As atualizações vêm do catálogo próprio deste repositório (só funciona com o
repositório público). O Homebrew Channel original fica escondido dos outros
catálogos, para não substituir esta versão.

> [!WARNING]
> **Estado: inicial.** Testado numa LG G2 (OLED65G26LA, webOS 9.2.1), por cima
> do Homebrew Channel 0.7.3, com o Debloat-TV.

---

Interfaces
----------

## Luna service

This application exposes a Luna service that other homebrew applications on
rooted devices may use. **In Debloat-TV Channel, `install`, `uninstall`,
`exec`, `spawn`, `setConfiguration`, `reboot`, `updateStartupScript` and
`elevateService` answer only this app, Debloat-TV's app
(`io.github.edocsil90.debloat-tv`, whose launch runs its installer through
`exec`) and the ids listed in
`/var/lib/webosbrew/allowed-callers`** (one per line; `*` answers everyone, as
upstream does). An app may still elevate its own service. A refused call's
error names the caller's id.

### `luna://org.webosbrew.hbchannel.service/install`
Download, verify and install an application.

**Arguments:**

* `ipkUrl` [string] - HTTP(s) URL for `ipk` application to install
* `ipkHash` [string] - SHA256 checksum of downloaded `ipk` application
* `subscribe` [boolean] - subscribe for status updates

**Returns:**

* `finished` [boolean] - returns `true` when application has been fully
  installed
* `statusText` [string] - current status/progress message
* `progress` [number] - percentage download progress

### `luna://org.webosbrew.hbchannel.service/exec`
Root code execution - this *may* not execute as root, if a device is not rooted.

**Arguments:**

* `command` [string] - command to execute

**Returns:**

* `error` [string] - error that may have occured
* `stdoutString` [string] - stdout as a unicode string representation
* `stdoutBytes` [string] - stdout as a base64 representation
* `stderrString` [string] - stderr as a unicode string representation
* `stderrBytes` [string] - stderr as a base64 representation

### `luna://org.webosbrew.hbchannel.service/spawn`
Root code execution, spawn a long-running process - this *may* not execute as
root, if a device is not rooted.

**Arguments:**

* `command` [string] - command to execute

**Returns:**

* `type` [string] - one of `stdoutData`, `stderrData`, `close`, `exit`
    * `stdoutData` - data incoming on stdout pipe
        * `stdoutString` [string] - stdout as a unicode string representation
        * `stdoutBytes` [string] - stdout as a base64 representation
    * `stderrData` - data incoming on stderr pipe
        * `stderrString` [string] - stderr as a unicode string representation
        * `stderrBytes` [string] - stderr as a base64 representation
    * `close` - child process closed all its stdio streams
        * `closeCode` [number] - exit code
    * `exit` - child proess ended
        * `exitCode` [number] - exit code

### `luna://org.webosbrew.hbchannel.service/getAppInfo`
`luna://com.webos.applicationManager/getAppInfo` call replicated using
devmode-only endpoints.

## Repository management

webOS application (or remote device, via SSAP) may request the channel to
add an external repository, by launching it with the following launch params:

```json
{
    "launchMode": "addRepository",
    "url": "https://url-to-repository.com"
}
```

This will automatically jump to Settings view and open up "Add repository"
prompt with URL filled in.

This can be tested by using `ares-launch` as follows:
```sh
ares-launch org.webosbrew.hbchannel -p '{"launchMode":"addRepository","url":"https://google.com"}'
```

Development
-----------

### Environment
Some libraries used by this project are submodules of this repository. Use
following command when cloning:
```sh
git clone --recursive https://github.com/Edocsil90/Debloat-TV-Channel
```

All required development packages are distributed via npm. In order to install
them in a local directory run:
```sh
npm install
```

### Technology stack
Frontend is based on last development version of [enyo](https://github.com/enyojs).
(dated january 2017) While this definitely is not the cool and jazzy latest
technology, it provides us with a sensible UI toolkit for TV-based application
that seems to work pretty well with versions of webOS as old as 1.x. We are
currently using enyo built-in `enyo-dev` packager. This requires us to write
code that'll be run directly on target platforms (no babel/transpilation of newer
ES dialects - no arrow functions, no const, no promises, etc.). In the future
we may migrate to some webpack-based solution around that.

Service is packaged using webpack & babel, thus, with enough shims and patches,
we can write and use some modern ES features (like Promises, arrow functions,
async functions, const, etc.) while targeting NodeJS 0.10 (used on earliest
webOS versions)

### Development TV setup

#### Configuring @webosose/ares-cli with Developer Mode App
This is partially based on: https://webostv.developer.lge.com/develop/app-test/using-devmode-app/
* Install Developer Mode app from Content Store
* Enable developer mode, enable keyserver
* Download TV's private key: `http://TV_IP:9991/webos_rsa`
* Configure the device using `ares-setup-device` (`-a` may need to be replaced with `-m` if device named `webos` is already configured)
  * `PASSPHRASE` is the 6-character passphrase printed on screen in developer mode app
```sh
ares-setup-device -a webos -i "username=prisoner" -i "privatekey=/path/to/downloaded/webos_rsa" -i "passphrase=PASSPHRASE" -i "host=TV_IP" -i "port=9922"
```

#### Configuring @webosose/ares-cli with rooted TV
* Enable sshd in the Debloat-TV Channel app (on by default)
* Generate ssh key on developer machine (`ssh-keygen`)
* Copy the public key (`id_rsa.pub`) to `/home/root/.ssh/authorized_keys` on TV
* Configure the device using `ares-setup-device` (`-a` may need to be replaced with `-m` if device named `webos` is already configured)
```sh
ares-setup-device -a webos -i "username=root" -i "privatekey=/path/to/id_rsa" -i "passphrase=SSH_KEY_PASSPHRASE" -i "host=TV_IP" -i "port=22"
```

**Note:** @webosose/ares-cli doesn't need to be installed globally - you can use a package installed locally after `npm install` in this repo by just prefixing above commands with local path, like so: `node_modules/.bin/ares-setup-device ...`

### Frontend development
EnyoJS is able to watch for frontend changes, but does not expose a HTTP server.

```sh
npm run build -- --watch

# ...in a separate terminal:
python -m http.server -d dist/
```

### Production build
```sh
rm -rf dist && npm run build -- --production && npm run build-service -- --env production && npm run package
```

### Full application testing / deployment
```sh
rm -rf dist && npm run build && npm run build-service && npm run package && npm run deploy && npm run launch
ssh root@10.0.0.2 -p 9922 /media/developer/apps/usr/palm/services/org.webosbrew.hbchannel.service/elevate-service
```

### Service testing
```sh
npm run build-service && \
    cat dist/services/service.js | ssh root@10.0.0.2 -p 9922 sh -c 'cat > /media/developer/apps/usr/palm/services/org.webosbrew.hbchannel.service/service.js && pkill -f org.webosbrew.hbchannel.service'
ssh root@10.0.0.2 /media/developer/apps/usr/palm/services/org.webosbrew.hbchannel.service/run-js-service -k -n /media/developer/apps/usr/palm/services/org.webosbrew.hbchannel.service
```

### Update startup.sh script
```sh
cp /media/developer/apps/usr/palm/services/org.webosbrew.hbchannel.service/startup.sh /var/lib/webosbrew/startup.sh
```

### Release engineering
```sh
npm version minor
git push origin main --tags
```

### Testing
Before every release following features should be verified:

* Releases with startup.sh updates:
  * A single "/var/lib/webosbrew/startup.sh updated!" or
    "/media/cryptofs/apps/usr/palm/services/com.palmdts.devmode.service/start-devmode.sh
    updated!" notification should pop up on first Homebrew Channel launch *once*.
  * Further app launches should *not* show any other notifications (unless
    Homebrew Channel is rolled back to some older version)

* Non-installed app info page:
  * Install button should be enabled
  * Launch button should be disabled
  * "Project page" and inline application description links should be clickable
    and should open system browser
  * After clikcing "Install" button should transform into a progress bar
  * Installation should finish with "Application installed: Application Name" -
    no other notifications should be shown.
  * After installation "Launch" button should be enabled, "Install" button
    should be disabled and called "Completed"

* Installed app info page:
  * Update button should be disabled
  * Launch button should be enabled and should launch selected application
  * After pressing remote button 5 disabled "Update" button should transform to
    enabled "Reinstall" button. Clicking it should perform usual package
    installation.
  * Uninstall button should be enabled and should remove an application when
    pressed.
  * On Homebrew Channel app info page Launch and Uninstall buttons shoud always
    be *disabled*.
  * If an update is available for application "Version" should show eg. "0.1.2
    (installed: 0.1.0)"

* Homebrew Channel Self-update - reinstall/update can be force-enabled by
  pressing remote button 5 on Homebrew Channel app page.
  * Self-update should show the following notifications:
    * Performing self-update...
    * Performing self-update (inner)
    * Elevating...
    * Self-update finished!
  * "Package info fetch failed: ..." notification should *not* be shown.

* Settings page:
  * Root status should show "ok"
  * "System reboot" button should perform a full system reboot
  * "Add repository" button should show an URL text prompt. Entering an invalid
    url "aaa" and going back to main page should show "An error occured while
    downloading some repositories: aaa (0)". Main page should still be
    navigatable and applications should be installable. Pressing on "aaa"
    repository in settings should remove it from the list.
  * Switching off all repositories (Default repository / Extra non-free
    software) and going back to main page should produce an empty page without
    any errors. Going back to settings and enabling these back again should
    populate main apps list page back again.
  * Switching "Root Configuration" options should not show any errors. "Root
    Configuration" option values should be saved immediately - after going back
    to main page, then going to settings again - these should show correct
    values, as last set on the settings page. (a second ago)
    After pressing "System reboot" apropriate configuration should get applied.

* Root execution service:
  * Homebrew using `/exec` and other endpoints should work correctly. Good
    testing target is "Custom Screensaver" app since it uses plain `/exec` calls
    without going through its own service.

* Autostart:
  * On TVs without persistent script boot hook (eg. crashd) Telnet/sshd should
    be accessible (when enabled) *before launching Homebrew Channel itself*.

Credits and licence
-------------------

Debloat-TV Channel is built on [Homebrew Channel](https://github.com/webosbrew/webos-homebrew-channel)
by the webOS Brew contributors, used under the MIT licence. Released under the
[MIT licence](LICENSE).
