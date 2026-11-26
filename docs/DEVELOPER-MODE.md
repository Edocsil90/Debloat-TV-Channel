# Using Debloat-TV Channel without root (Developer Mode)

LG's own **Developer Mode** app lets you install apps (`.ipk` files) on your
TV without rooting it. It is an official LG tool, so nothing on the TV is
modified, and every app you install runs sandboxed, as an ordinary app.

## What works and what doesn't

| | Developer Mode (no root) | Rooted TV |
|---|---|---|
| Install apps from the catalog with Debloat-TV Channel | ✅ | ✅ |
| Update Debloat-TV Channel from its own catalog | ✅ | ✅ |
| Apps keep working with no time limit | ❌ removed when the session runs out | ✅ |
| SSH as root, startup scripts (`init.d`), failsafe mode | ❌ | ✅ |
| [Debloat-TV](https://github.com/Edocsil90/Debloat-TV) server (ad and telemetry blocking, debloating) | ❌ needs root | ✅ |

Without root, Debloat-TV Channel is an app installer and nothing more: its
service runs as an ordinary user, and the hardened root features have nothing
to protect.

## Setting it up

1. On a computer, create a free account at
   [webostv.developer.lge.com](https://webostv.developer.lge.com).
2. On the TV, install **Developer Mode** from LG's app store, open it and sign
   in with that account.
3. Switch **Dev Mode Status** on. The TV restarts.
4. Open Developer Mode again and switch **Key Server** on.
5. On the computer, install [webOS Dev Manager](https://github.com/webosbrew/dev-manager-desktop),
   add the TV by its IP address and the passphrase the Developer Mode app
   shows.
6. Download `org.webosbrew.hbchannel_<version>_all.ipk` from
   [this repository's releases](https://github.com/Edocsil90/Debloat-TV-Channel/releases)
   and install it with Dev Manager.

## Keeping it safe

- **Switch Key Server off once the TV is added.** While it is on, any device
  on your network can download the key that opens the TV's developer SSH. It
  also switches off when the TV restarts.
- **The session expires.** When it runs out, Developer Mode switches off and
  the apps you installed with it are removed. Extend it in the Developer Mode
  app, or with Dev Manager's "Renew session", before it runs out.
- **Treat the session token as a password.** Scripts that renew the session
  automatically use a token from the TV; anyone holding it can keep your
  developer session alive.
- **TV updates.** LG's firmware updates fix security flaws. Holding them back
  leaves those flaws open on a device that sits on your network and runs a web
  browser and third-party apps. That trade-off is yours to make.

---

## Português

O **Modo de Programador** (Developer Mode) da LG permite instalar apps
(`.ipk`) na TV sem root. É uma ferramenta oficial da LG: a TV não é
modificada e as apps correm isoladas, como qualquer outra.

- **Funciona:** instalar apps do catálogo com o Debloat-TV Channel e
  atualizá-lo a partir do catálogo próprio.
- **Não funciona sem root:** SSH como root, scripts de arranque, modo
  failsafe, e o servidor do [Debloat-TV](https://github.com/Edocsil90/Debloat-TV)
  (bloqueio de anúncios e telemetria, debloat).
- **Segurança:**
  - desliga o **Key Server** depois de adicionares a TV;
  - a sessão expira e, quando expira, as apps instaladas são removidas
    (renova-a antes);
  - o token de renovação automática é como uma password;
  - as atualizações da LG corrigem falhas de segurança, por isso não as
    instalar tem um custo.

Os passos de instalação estão na secção [Setting it up](#setting-it-up).
