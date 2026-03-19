# Avatar Images

This folder contains placeholder SVG avatar images used by the IndiaMART MIS application.

## Required Files
- `default-avatar.svg` — shown when a user has not uploaded a profile picture.
- `admin.svg`, `manager.svg`, `viewer.svg` — sample placeholders for default users created by `init_db.py`.

## Customizing Avatars
If you want to replace these placeholders with actual artwork or photos, replace the SVG files with your own images (keep the same filename), or update the `profile_image` field in the `User` model to point to a different file name.

## Notes
- Uploaded profile images are stored in `static/images/avatars/` via the profile form upload.
- The application expects `current_user.profile_image` to contain a path relative to the `static/images/` folder (e.g., `avatars/my-photo.png`).
