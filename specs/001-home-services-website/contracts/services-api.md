# Contract: Services API

Feature: `001-home-services-website` | Date: 2026-07-22

Read-only endpoint serving the mocked service catalog. Backed by static mock data in
`src/lib/mock/services.ts`. Implemented as a Next.js route handler.

## GET /api/services

Returns the list of services, optionally filtered by category and/or search query.

### Query parameters

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `category` | string | No | Category `id` to filter by |
| `q` | string | No | Case-insensitive keyword matched against service name/description |

### Response 200 OK

```json
{
  "categories": [
    { "id": "cleaning-pest-control", "name": "Cleaning & Pest Control" }
  ],
  "services": [
    {
      "id": "full-home-deep-cleaning",
      "name": "Full Home Deep Cleaning",
      "categoryId": "cleaning-pest-control",
      "description": "Top-to-bottom deep clean of your entire home.",
      "includes": ["Kitchen", "Bathrooms", "Floors", "Dusting"],
      "price": 2499,
      "priceUnit": "onwards",
      "durationMinutes": 240,
      "rating": 4.8,
      "imageRef": "/images/services/deep-cleaning.jpg"
    }
  ],
  "total": 50
}
```

### Behavior

- With no params: returns all 50 services and all categories.
- With `category`: returns only services whose `categoryId` matches; `total` reflects the
  filtered count.
- With `q`: returns services whose name or description contains the term (case-insensitive).
- `category` + `q` combine with AND semantics.
- No matches returns `200` with `"services": []` and `"total": 0` (empty state — FR-015).

## GET /api/services/{serviceId}

(Optional convenience; the detail page may also read the mock directly.)

### Response 200 OK — single service object (shape as above)

### Response 404 Not Found

```json
{ "error": "SERVICE_NOT_FOUND", "message": "No service exists with the given id." }
```

Drives the friendly not-found state (FR-016).
