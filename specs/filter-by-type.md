# Filter the media list by type

## Goal

A user sees only the items of one type in their media list: only books, only movies, only series or only games. The client asks for this with the `type` query parameter of `GET /media`. Without `type`, the list holds items of all types, as now.

## Behavior

Done when each statement below is true on a running server.

### The `type` parameter

- `GET /media` accepts the optional query parameter `type` with exactly four values: `book`, `movie`, `series`, `game`.
- `type` takes one value per request.
- With `type`, the list holds only the user's items of that type.
- Without `type`, the list holds the user's items of all types, exactly as before this feature.

### With other parameters

- `type` and `status` together give the items that match both. `type=book&status=completed` returns only completed books.
- `sort` orders the filtered items. `sort=rating&type=movie` returns only movies, in the rating order.
- `page` and `perPage` page through the filtered items.
- `totalItems` and `totalPages` count only the items that match every filter in the request.

### Response

- The response shape is unchanged: `items`, `page`, `perPage`, `totalItems`, `totalPages`.
- The response has no top-level `type` field. Each item in `items` keeps its own `type` field.
- When no item matches, the response is 200 with an empty `items` array, `totalItems: 0` and `totalPages: 0`.

### Invalid values

- Any value of `type` other than exactly `book`, `movie`, `series` or `game` gives 400 with the body `{ message, errors }`, where `errors` has the key `type`.
- The error uses the same format and validation as an invalid `status` or `sort`. The text of `message` and `errors.type` is not fixed.

### Documentation

- `docs/openapi.yaml` describes `type` on `GET /media`: its four values, that it is optional, that it combines with `status` by "and", and the 400 response for an invalid value.
- `PRD.md`, Features: the media list is "filtered by status and by type".
- `PRD.md`, Media list business rules: a rule "Optional filter by type".
- `PRD.md` no longer has the sentence "The filter by type is planned in `ROADMAP.md`." The sentence "No other features are planned now." stays.

## Edge cases

Each request below gives 400 with an error on `type`:

- Other letter case: `type=Book`, `type=MOVIE`.
- An empty value: `type=`.
- Spaces around the value: `type=%20book`.
- The parameter repeated: `type=book&type=movie`.
- Several values in one parameter: `type=book,movie`.
- An unknown value: `type=film`, `type=anime`.

Other cases:

- A user with no items of the requested type: 200 with an empty `items` array, `totalItems: 0`, `totalPages: 0`.
- A `type` and `status` pair that no item matches: the same empty response.
- A `page` past the last page of the filtered list: an empty `items` array, with `totalItems` and `totalPages` of the filtered list.
- Another user's items never appear in the list, whatever `type` is.
- A misspelled parameter name, such as `types=book` or `Type=book`, is an unknown query parameter. `GET /media` ignores unknown query parameters, as now: the request applies no type filter and gives 200 when the other parameters are valid.

## Out of scope

- A filter by several types in one request.
- Filters by other fields: `title`, `rating`, `completedAt`.
- Changes to the database schema, including a new index.
- Changes to creating, updating and deleting items.
- Changes to sorting: the values of `sort` and the order each gives.
- New media types.
- New or changed tests. The behavior is checked by requests to the running server, including every case in Edge cases.

## Workflow

- `ROADMAP.md` marks the task `done` only after the implementation is checked by requests to the running server and reviewed with `/code-review`, in the final commit.

## Open questions

None.
