# OpenProject Integration for Thunderbird

This Thunderbird MailExtension adds **Convert to OpenProject work package…** (German: **In OpenProject-Arbeitspaket umwandeln…**) to the message context menu. It creates an OpenProject work package from one selected email.

## Development

The extension targets Thunderbird 115 or newer. Build an installable development package with:

```sh
npm run build
```

Install `openproject-thunderbird-integration.xpi` through Thunderbird's Add-ons Manager. Configure the OpenProject URL and a personal API token in the extension's options.

The token is stored in Thunderbird's local extension storage and sent only to the configured OpenProject server. Email attachments are intentionally not uploaded.
