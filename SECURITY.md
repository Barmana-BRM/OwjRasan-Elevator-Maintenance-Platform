# Security Policy

This repository is a portfolio implementation and must not be treated as a production service without review.

## Reporting a vulnerability

Please use GitHub's **Private vulnerability reporting** feature for the repository. Do not open a public issue containing secrets, exploit details, personal data, or financial information.

## Publication checklist

- Keep `.env` files and real credentials out of Git.
- Rotate any value that has previously been shared outside the approved secret store.
- Review authentication, authorization, validation, uploads, logs, dependencies, and external integrations.
- Enable branch protection, dependency alerts, secret scanning, and code review.

Project-specific note: Most operational records are demonstration data. Add offline-first mobile storage, secure authentication, persistent work orders, media uploads, signatures, notification delivery, and synchronization conflict handling for field deployment.
