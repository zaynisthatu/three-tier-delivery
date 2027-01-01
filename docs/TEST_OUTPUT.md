# Test output

```
$ node --test   # api
✔ liveness does not depend on the database
✔ readiness fails when the database is down
✔ lists items
✔ creates an item
✔ rejects an empty name
✔ hides internal errors
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 216.776606
$ tofu validate   # terraform
Success! The configuration is valid.
```
