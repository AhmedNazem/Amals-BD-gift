# Room Studio rework: review and plan

Status: all four steps are built (`room-studio-stations`, `room-picture-picker`, `room-studio-states`, `room-publish-summary`).
The two questions at the end are still open.

Reviewed on 11 December 2026 at 1366 × 607 and 390 × 664, in English and Arabic, with stand-in data.

## What works today

- One page: a floor-plan drawing on the left, three numbered groups of settings on the right, and a row of actions:
  Save draft, Walk through draft, Publish room, and Restore previous room once there is one.
- Two kinds of room. The Crescent Gallery has three wall positions for entrance paintings. The Wide and Intimate
  ateliers have a cabinet and rose she places by tapping the plan or using sliders.
- The walkthrough opens the private draft full screen, including unsaved changes.
- Nothing spills sideways at any size, and every control is large enough to tap.

## What gets in her way

1. **The drawing and the choices are not connected.** The crescent drawing shows no wall positions, so
   "Wall position 1, 2, 3" has nothing to point at. She can't see which painting hangs where without walking through.
2. **Paintings are chosen by title alone.** Each wall position is a plain drop-down menu of titles. There are no
   pictures, and the menu looks like the operating system's, not the studio's.
3. **No sign of unsaved changes.** Nothing says the room differs from the saved draft or from what visitors see.
   Leaving the page, or going Back, quietly drops her changes. The painting editor warns; Room Studio doesn't.
4. **Publishing has no pause.** "Publish room" changes the visitors' room at once, with no confirmation and no summary
   of what will change. Restore is there, but she has to know to look for it.
5. **Feedback is a plain line of text.** "Private draft saved." appears under the buttons, unlike the rest of the
   dashboard, which uses the turning ring, the drawn check and the notices above the page.
6. **The atelier sliders have no values or units.** "Cabinet across" and "Rose height" move without saying where to.
   The plan's two labels are 11 px, below the dashboard's 12 px floor.
7. **On phones the actions are far away.** Save, Walk through and Publish sit below every setting, so after changing
   wall position 1 she scrolls past the rest to save.

## Proposed rework, in four small branches

Each branch is reviewable alone, and none changes the room's stored shape, so no back-end work is needed.

1. **Wall positions on the drawing.** Draw the three stations on the crescent, numbered, each showing a small
   thumbnail of its painting (or an empty frame). Tapping a station opens the picker for that position. Selecting a
   position in the list highlights its station. The atelier plans get the same treatment for the cabinet.
2. **A picture picker.** Replace the drop-down menus with a small sheet of thumbnails: published paintings first,
   drafts marked, "Leave empty" as its own tile, and the current choice ringed. Swapping, as today, is kept: picking a
   painting already hung elsewhere trades their places, and the two thumbnails glide to their new spots.
3. **Draft, saved and live states.** A quiet line under the heading: "Unsaved changes", "Draft saved, not yet live" or
   "Visitors see this room". The same leave warning as the painting editor, for links, Back and closing the tab.
   Save draft uses the dashboard's ring and drawn check.
4. **Publish with a summary.** Publish asks once, listing what changes for visitors ("Wall position 2: A little
   nocturne → A rose in the quiet"). Afterwards, a notice offers "Undo" for a short while, using the existing restore.
   On phones, Save and Publish live in the same sticky bar as the painting editor.

Small fixes that fit in branch 3: values beside the sliders ("1.2 m left of centre"), and plan labels at 12 px.

## Questions for you

- Should the walkthrough stay full screen, or would a small live preview beside the plan be more useful, with full
  screen as an option?
- Do you want the Wide and Intimate ateliers kept? If Amal will only use the Crescent Gallery, the studio can be much
  simpler.
