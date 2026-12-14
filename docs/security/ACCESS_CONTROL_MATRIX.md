# Access Control Matrix

| Capability | Anonymous visitor | Admin |
|---|---:|---:|
| Read published public pages | Allow | Allow |
| Read draft/unpublished/archived content | Deny | Allow |
| Submit contact/support inquiry | Allow with validation/rate limit | Allow |
| Subscribe/opt out | Allow with consent | Allow/manage |
| Submit feedback | Allow with validation/rate limit | Allow/manage |
| Access `/admin/**` | Deny | Allow |
| Create/edit/preview/publish/archive CMS content | Deny | Allow |
| Manage media/settings | Deny | Allow |
| Export subscribers | Deny | Allow with audit |

The only approved CMS role in the current SRS is `Admin`; no public-account or `Editor` role is introduced.
