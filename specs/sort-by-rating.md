# Sort the media list by rating

## Goal

A user sees their media list with the highest-rated items first. The client asks for this order with the `sort` query parameter of `GET /media`. Without `sort`, the list keeps its current order: newest first.

Sorting changes only the order of the items. It never changes which items the list returns or how many.

## Behavior

Done when each statement below is true on a running server.

### The `sort` parameter

- `GET /media` accepts the optional query parameter `sort` with exactly two values: `createdAt` and `rating`.
- The default value of `sort` is `createdAt`.
- Without `sort`, the list is in the current order: `createdAt` newest first, then `id` highest first.
- `sort=createdAt` gives the same order as a request without `sort`.
- The client cannot choose the direction. There is no `order` parameter.

### `sort=rating`

- Items with a rating come first, from the highest rating to the lowest: 5, 4, 3, 2, 1.
- Items without a rating come after all rated items. This group holds `planned` and `in_progress` items and `completed` items with no rating.
- Items with the same rating, and items in the group without a rating, are ordered newest `createdAt` first, then highest `id` first.
- The list holds the same items as the same request without `sort`: `totalItems` and `totalPages` are equal.
- `sort=rating` works together with `status`, `page` and `perPage`. Pages follow the order above, so while the list does not change, the pages together hold each item exactly once.
- `sort=rating&status=completed` returns completed items with a rating first, then completed items without a rating.

### Response

- The response shape is unchanged: `items`, `page`, `perPage`, `totalItems`, `totalPages`.
- The response has no `sort` field. Only the order of `items` changes.

### Invalid values

- Any value of `sort` other than exactly `createdAt` or `rating` gives 400 with the body `{ message, errors }`, where `errors` has the key `sort`.
- The error uses the same format and validation as an invalid `status`. The text of `message` and `errors.sort` is not fixed.

### Documentation

- `docs/openapi.yaml` describes `sort` on `GET /media`: its two values, the order each one gives, the place of items without a rating, and that the default is `createdAt`.
- `PRD.md` describes the new sort option in the Features section and in the Media list business rules.
- The `PRD.md` line "No other features are planned now." matches the agreed features.

## Edge cases

Each request below gives 400 with an error on `sort`:

- Other letter case: `sort=Rating`, `sort=createdat`.
- An empty value: `sort=`.
- Spaces around the value: `sort=%20rating`.
- The parameter repeated: `sort=rating&sort=createdAt`.
- An unknown value: `sort=title`.

Other cases:

- A list where no item has a rating: `sort=rating` returns the items in the default order.
- A list with no items: `sort=rating` returns an empty `items` array, as the default order does.
- Another user's items never appear in the list, whatever `sort` is.

## Out of scope

- Sorting by other fields: `title`, `type`, `completedAt`, `updatedAt`.
- A choice of sort direction.
- A filter for items with or without a rating.
- The filter by type. It is a separate task in `ROADMAP.md`.
- Changes to the database schema, including a new index.
- Changes to creating, updating and deleting items.
- New or changed tests. The behavior is checked by requests to the running server, including every case in Edge cases.

## Open questions

None.
