# Firestore Security Specification - AI Commerce Deal Agent

## Data Invariants
- Users can only read/write their own profile data.
- Products are publicly readable, but only admins can write to them.
- Users can only read their own carts and orders.
- Reviews are publicly readable, but only authenticated users can create them and they must own the review.
- Admin role is protected and cannot be self-assigned.

## The Dirty Dozen (Vulnerability Test Cases)
1. User A tries to update User B's profile.
2. Unauthenticated user tries to create a product.
3. User tries to set their own role to 'admin' during registration.
4. User tries to delete an order they don't own.
5. User tries to create an order with a total price that doesn't match the items (Relational Sync Gap).
6. User tries to inject a 1MB string into the product 'name' field.
7. User tries to modify the 'createdAt' timestamp of an existing order.
8. User tries to list all carts (Query Scraping).
9. User tries to create a review for a product that doesn't exist.
10. User tries to update User B's cart.
11. Admin tries to delete a user profile without authorization (if admin not verified).
12. User tries to update a product price directly.

## Deployment Plan
1. Apply restrictive rules_version = '2'.
2. Use helper functions for identity and validation.
3. Enforce strict schema checks for every write.
