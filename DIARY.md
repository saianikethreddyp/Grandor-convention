# Project diary

A record of decisions, for whoever works on this next. Add new entries at the top.

## 2026-12-15: Food step rebuilt

- One list of the four menus. Each has a box for breakfast, lunch, dinner and snacks: type the number of
  persons, or leave it blank. There are no switches or checkboxes, because the owner asked for it to be simple.
- One sessions count applies to all food. This replaces the Veg / Non-Veg / Both choice and the catering
  notes in the first entry.
- Cost = persons x price x sessions. `config/prices.ts` holds a price per food type in each menu; for now all
  four food types in a menu share the same sample price.
- Drafts saved before this change open, but their food choices must be entered again.

## 2026-12-15: Free step switching, quotation diary removed

- **Steps** can be opened in any order from the progress bar. "Next" still checks the current step, and the
  summary opens only when every step is complete.
- **The in-app quotation diary is gone** at the owner's request. Entries below that mention it are history.
  Only one draft is stored; downloaded PDFs are the record of quotations.

## 2026-12-15: Design polish

- **Gold** is reserved for the selected option, finished steps and the grand total.
- **The arch** from the logo marks the current step and the grand total, and appears nowhere else.
- **Extras** is one list of compact rows. Other steps keep separate cards.
- **Icons** are 18px with a 1.5 stroke. Text uses regular and medium, with semibold for totals only.

## 2026-12-15: First version

Built the full seven-step flow, live pricing, PDF and quotation diary.

Decisions the brief left open:

- **Diary:** a quotation is saved on reaching the final summary, with the prices of that day. Reopening it
  uses current prices and shows a notice if the total differs.
- **Complete stage setup** is charged in addition to stage height and decoration.
- **Custom options:** stage height is per foot, parking is per vehicle, decoration is one fixed price.
- **DJ and orchestra** are priced per hour.
- **Catering** can be left unselected for events without food.
- **Food sessions** follow the number of food types until raised by hand. One menu price applies to every meal.
- **People Count** (step 5) and **Expected Guest Count** (step 6) are the same value.
- **Email** and additional requirements are optional; other customer fields are mandatory.
- **English text only:** the PDF library cannot shape Telugu or Hindi, so the forms reject those scripts.

Still to do:

- Review the terms. (Name, contact details and the logo from grandoraconvention.com were added on 2026-12-15.)
- Replace the illustrative prices.
- Decide whether GST applies, and add it to `TAXES` if so.
