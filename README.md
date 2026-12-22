# [donatr.eu](https://donatr.eu) [![CI](https://github.com/Koeroesi86/donatr/actions/workflows/ci.yml/badge.svg)](https://github.com/Koeroesi86/donatr/actions/workflows/ci.yml)

A platform to help donations reach the place where they are most needed. It started to help Ukraine 🕊

**Live site: [donatr.eu](https://donatr.eu)**

## What it is

Donatr is for two groups:

* **People looking for where to donate.** Browse [organisations](https://donatr.eu/organisations), find their [locations](https://donatr.eu/locations) on a map, or search the [needs](https://donatr.eu/needs) by name.
* **Organisations that collect donations.** They keep their locations, and what each location needs, up to date.

A location belongs to an organisation and has a name, an address and a pin on the map. A need is a named item requested at one location. It is shown on that location's page and in the searchable list of all needs. The list is empty when no organisation has a need listed.

![Map and list of locations on donatr.eu](docs/images/locations.png)

![Organisations on donatr.eu](docs/images/organisations.png)

## For organisations

To get listed, or to get edit access for your organisation or location, use the [contact form](https://donatr.eu/contact).

What is published about you: the organisation's name and description, its locations (name, address and map position) and their needs. All of it is public.

With edit access you use an access code on the [edit page](https://donatr.eu/edit) to maintain what the code covers:

* **Location access:** the location's name, map position and needs.
* **Organisation access:** the organisation's name and description, its locations and their needs.

## Support

Donations for organisations go directly to them. They never pass through Donatr, and Donatr takes no fee from them.

Donatr is an open source platform, run by its maintainer, [Koeroesi86](https://github.com/Koeroesi86).

**Support the platform:** this is separate from donating to an organisation. [Sponsorship on GitHub](https://github.com/sponsors/Koeroesi86) goes to the maintainer to support running Donatr, and none of it reaches the organisations listed on the site.

## Contributing

* **Translations:** the English source texts are in [en.ts](src/providers/translations/en.ts). Other languages are edited in the app, not in this repository. Ask for translation access through the [contact form](https://donatr.eu/contact). Texts without a translation are shown in English.
* **Bugs and features:** [open an issue](https://github.com/Koeroesi86/donatr/issues/new).
* **Code:** issues labelled [good first issue](https://github.com/Koeroesi86/donatr/labels/good%20first%20issue) or [help wanted](https://github.com/Koeroesi86/donatr/labels/help%20wanted) are good places to start.

## Development

### Dependencies
* npm
* NodeJS (LTS, see `.nvmrc` — run `nvm use`)

**Build**
```shell script
npm run build
```

**Run locally**
```shell script
npm start
```

**Configuration**

`JWT_SECRET` signs the access tokens. In production it is required and must be at least 32 bytes, otherwise the API does not load. Set it as an environment variable of the server process, or in a `.env` file in the folder above `DATA_BASE_PATH` (`/var/www/donatr.eu/.env` in production, the repository root locally). Copy [.env.example](.env.example) to start. The environment variable wins over the file. Never put it in [serverConfig.js](serverConfig.js) or commit it, as the repository is public. Without it, development builds use a fixed, insecure secret.

Generate one with:
```shell script
openssl rand -base64 48
```

Changing it invalidates all issued tokens, so everyone has to log in again.

**Test** (lint, type check, unit and integration tests)
```shell script
npm test
```

* **Unit** (`npm run test:unit`): next to the source in `src/`.
* **Integration** (`npm run test:integration`): in `tests/integration/`, the API and the server rendering against a real database.
* **End-to-end** (`npm run test:e2e`): in `tests/e2e/`, a browser against the built app on port 3100. Build it first with `npm run bundle`, and once run `npx playwright install chromium`.

Jest runs through `npm run jest`, which enables Node's `--experimental-vm-modules`. Several dependencies are ESM-only and need it, so set `NODE_OPTIONS=--experimental-vm-modules` when running jest from an IDE.

## License

[MIT](LICENSE)
