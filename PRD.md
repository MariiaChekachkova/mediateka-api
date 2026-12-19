# mediateka-api: Product Requirements

## Product

A REST API where a person keeps a private list of books, movies, series and games they plan to consume, are consuming, or have finished. There is no frontend; clients call the API over HTTP.

The project runs only locally.

## Users

Each user account belongs to one person and holds that person's own list. Users never see each other's items.

## Features

- Accounts: register with email and password, log in, log out, get the current user. A session lives in an HTTP-only cookie.
- Media items: create, read one, update, delete.
- Media list: newest first or sorted by rating, paginated, filtered by status.

The filter by type is planned in `ROADMAP.md`. No other features are planned now.

## Business rules

### Accounts

- An email belongs to at most one account. Email is case-insensitive (stored in lower case).
- A password has at least 8 characters.
- A session expires 7 days after login or registration. Registration logs the user in.
- A failed login gives the same message whether the email exists or not.

### Media items

- An item has a title (1–100 characters after trimming spaces), a type and a status.
- Types: `book`, `movie`, `series`, `game`.
- Statuses: `planned` (default), `in_progress`, `completed`.
- A user can read, change and delete only their own items. Another user's item behaves as if it does not exist.

### Rating and completion

- A rating is an integer from 1 to 5.
- A rating is allowed only for completed items. A rating sent for an item that is not completed is rejected.
- When an item becomes completed, its completion date is set to that moment.
- While an item stays completed, its completion date does not change, and a new rating replaces the old one.
- When an item leaves `completed`, its rating and completion date are cleared.

### Media list

- Sorted by creation date, newest first, by default.
- Optional sort by rating: highest first; items without a rating come after all rated items; items with the same rating, or without a rating, newest first. Sorting changes only the order, never which items are listed.
- Optional filter by status.
- 20 items per page by default, at most 100.

There are no other business rules.

## Open questions

The current behavior is listed for each question. It stays until the product owner decides.

1. Must a completed item have a rating? Now: the rating is optional.
2. Can a user remove the rating of a completed item? Now: no; the rating can only be replaced.
3. What happens to the rating and completion date when an item leaves `completed`? Now: both are cleared, and completing the item again sets a new date with no rating.
4. Can a user set the completion date, for example for a book finished last year? Now: no; it is always the moment of completion.
5. Can a user have two items with the same title and the same type? Now: yes; titles are not unique.
