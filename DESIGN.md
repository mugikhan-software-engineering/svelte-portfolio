---
name: Mugi Khan
description: A toy-brick instruction booklet that builds the visitor's app.
colors:
  sky: '#62c6ff'
  yellow: '#ffd400'
  green: '#2fbf6b'
  blue: '#1259d0'
  red: '#d3221a'
  red-dark: '#ab1710'
  ink: '#12203a'
  white: '#ffffff'
  error: '#b3150e'
  muted: '#56637c'
  slate: '#3a507a'
  hover-sky: '#e3f5ff'
  brick-red: '#ee2e24'
  brick-blue: '#1467e0'
  metal: '#c3cfdd'
  screen: '#1b2c4d'
typography:
  display:
    fontFamily: 'M PLUS Rounded 1c, sans-serif'
    fontSize: 'clamp(2.6rem, 6.1vw, 5.5rem)'
    fontWeight: 900
    lineHeight: 1
    letterSpacing: '-0.035em'
  headline:
    fontFamily: 'M PLUS Rounded 1c, sans-serif'
    fontSize: 'clamp(2.35rem, 5vw, 4.25rem)'
    fontWeight: 900
    lineHeight: 1.04
    letterSpacing: '-0.035em'
  body:
    fontFamily: 'M PLUS Rounded 1c, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 500
    lineHeight: 1.6
  numeral:
    fontFamily: 'M PLUS Rounded 1c, sans-serif'
    fontSize: 'clamp(4rem, 9vw, 8rem)'
    fontWeight: 900
    lineHeight: 0.95
  title:
    fontFamily: 'M PLUS Rounded 1c, sans-serif'
    fontSize: 'clamp(1.75rem, 3vw, 2.6rem)'
    fontWeight: 900
    lineHeight: 1.04
  lede:
    fontFamily: 'M PLUS Rounded 1c, sans-serif'
    fontSize: 'clamp(1.125rem, 1.5vw, 1.375rem)'
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: 'M PLUS Rounded 1c, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 700
    lineHeight: 1.6
rounded:
  control: '12px'
  box: '18px'
spacing:
  gutter: 'clamp(1.25rem, 3.4vw, 3rem)'
  section: 'clamp(4.5rem, 9vw, 8rem)'
components:
  button-primary:
    backgroundColor: '{colors.red}'
    textColor: '{colors.white}'
    rounded: '{rounded.control}'
    padding: '1rem 1.75rem'
  button-primary-hover:
    backgroundColor: '{colors.red-dark}'
  field:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: '0.8rem 1rem'
  choice:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.control}'
    padding: '0.8rem 0.5rem'
  choice-hover:
    backgroundColor: '{colors.hover-sky}'
  choice-selected:
    backgroundColor: '{colors.yellow}'
  pause-button:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    size: '2.75rem'
  pause-button-hover:
    backgroundColor: '{colors.yellow}'
  service-box:
    backgroundColor: '{colors.sky}'
    textColor: '{colors.ink}'
    padding: '1.1rem 1.4rem 1.4rem'
---

# Design System: Mugi Khan

## Overview

**Creative North Star: "The Building Instructions"**

The site looks like the booklet inside a box of toy bricks. Each section is one flat page of colour. Modern devices carry the pictures, with apps and websites built from bricks on their screens. Large numbers show the order.

The page moves where a toy would. Bricks drop, snap into place, and send ripples across the floor. The words stay still.

**Key Characteristics:**

- One flat colour fills each section.
- Isometric devices and bricks with navy outlines are the only illustration.
- One rounded typeface does every job, at weights 500, 700, and 900.
- Motion belongs to the bricks and devices.

## Colors

The palette is toy-box primaries with a navy outline colour.

### Primary

- **Red** (#d3221a): the main action. It turns to **Dark red** (#ab1710) on hover and while a message sends.
- **Sky** (#62c6ff): the page ground, the header, the first section, the website box, and focus rings in the form.

### Secondary

- **Yellow** (#ffd400): the build section, the online shop box, the selected choice, and focus rings on blue and navy.
- **Green** (#2fbf6b): the mobile app box and the pay button in the drawings.
- **Blue** (#1259d0): the contact section.

### Neutral

- **Ink** (#12203a): text, outlines, the footer, and the band under the shelf.
- **Slate** (#3a507a): the top of the shelf, and dark parts in the drawings.
- **Muted** (#56637c): placeholder text.
- **White** (#ffffff): the services and experience sections, form fields, and the form panel.
- **Hover sky** (#e3f5ff): a choice under the pointer.
- **Error** (#b3150e): error text and the outline of a wrong field.

### Drawings

The drawings use the `colors` list in `src/lib/brick_drawing.ts`. **Brick red** (#ee2e24) and **Brick blue** (#1467e0) are brighter than the page colours. White text on the page needs the darker versions. **Metal** (#c3cfdd) frames the devices, and **Screen** (#1b2c4d) fills the phone screen.

**The Red Button Rule.** Use the red button only for a main action.

## Typography

**Display and body font:** M PLUS Rounded 1c, self-hosted, with `sans-serif` as the fallback. Its round ends match the studs.

### Hierarchy

- **Display**: the page headline.
- **Headline**: section titles.
- **Numeral**: step numbers.
- **Title**: headings inside a section.
- **Lede**: story text and introductions.
- **Body**: running text, held to 42rem or less.
- **Label**: form labels, links, dates, and job titles.

Headings use tight tracking (-0.035em) and balanced line breaks.

## Layout

Sections run the full width with a shared gutter and a shared vertical space. The order is hero, build steps, services, experience, contact, and footer. The header stays at the top of the window, 5.25rem high, or 4.25rem below 768px.

- **Hero:** the text sits top left, and the phone lies bottom right. Below 900px the phone moves under the text.
- **Build steps:** two columns from 900px, and on a phone held sideways. On narrow screens the phone stays under the header while the steps pass below it.
- **Services:** three boxes of different widths and heights from 900px, then one column. Every box stands on the shelf on a wide screen. In one column, only the last box does.
- **Experience:** the introduction stays in view beside the job list from 900px.
- **Contact:** the introduction and a phone sit beside the form from 900px. Below that, the phone is hidden.

## Elevation & Depth

Interface elements have no shadows. Depth comes from the drawings: a full-colour top, a left face at 86% brightness, and a right face at 68%.

The hero phone darkens the floor bricks beside it, so it looks as if it rests on them. Service boxes fold back 30px. Each box has a lighter lid and a darker side in its own colour. The shelf is 30px deep to match.

## Shapes

Controls have a 12px radius and a 3px outline. The form panel and the footer dialog have an 18px radius and a 4px outline. Service boxes have square corners, a lid, and a side. Devices have rounded corners and a thin metal frame. Bricks have round studs. Lines 4px thick separate the jobs.

## Components

### Buttons

Solid red with heavy white text. Hover darkens the red. A press moves the button down 3px. While a message sends, the button darkens and shows three moving dots.

### Inputs

White with a navy outline. Errors appear only after the visitor tries to send. The outline turns to the error colour, and a message appears below.

### Choices

A radio group drawn as outlined boxes, two in a row. A box turns pale blue under the pointer and yellow when selected.

### Navigation

Plain bold links with a thick underline on hover. Below 768px a menu button opens a full-width list.

### Focus

A 4px outline, 3px away from the element. It is navy on light grounds, yellow in the contact section and the footer, and sky inside the form.

### Brick model

`BrickModel` renders a model from `src/lib/brick_models.ts` as SVG. `createDrawing` in `src/lib/brick_drawing.ts` supplies the tools: tiles, studs, blocks, and printed shapes on a floor or a wall. Add parts from back to front. On a wall, add rows from bottom to top.

Use `addMoving` for a part that an animation moves, and give the part a name. Set `isBelowFold` on a model outside the first view. The drawing then stays out of the server's HTML.

### Hero floor

`createBrickFloor` in `src/lib/brick_floor.ts` draws a plate of sky bricks on a canvas behind the phone. The plate shares the phone's stud grid. Its back edge runs parallel to the phone and passes below the text.

`animateHero` in `src/lib/animate_hero.ts` runs the scene:

1. The plate lays itself out from the phone.
2. The last card and the pay button drop onto the phone.
3. The chart bars change height, "Pay now" presses itself, and the label reads "Paid". This part repeats.

Landings, payments, and taps send a ripple across the floor. Bricks rise under a mouse. The scene stops when it leaves the window. A round pause button at the bottom right stops it at any time. The visitor cannot select the hero text, so a drag across the floor highlights nothing.

### Build steps

Five numbered steps: the plan, the screens, the data, the payments, and the launch. The parts of each step drop onto the phone as the visitor scrolls. The last step asks for an app name, which then appears on every phone and starts the message. A "Skip this part" link stays in view.

### Service box

A toy box that stands on a dark shelf. Its button selects the matching option in the contact form.

### Job

A row between thick lines, with the dates beside the company, job title, summary, and tools.

### Footer dialog

The name in the footer opens a white panel with the dedication. It rises 60px as it fades in.

### Not found page

The 404 page shows a half-built phone beside a link home.

## Do's and Don'ts

### Do:

- **Do** build new illustrations with `createDrawing` and `BrickModel`.
- **Do** show every model whole.
- **Do** keep the finished phone visible with reduced motion and without JavaScript.
- **Do** keep the hero's brick floor clear of the text, and keep its pause button.
- **Do** name past employers only in the experience section.

### Don't:

- **Don't** use the LEGO name, logo, or figures.
- **Don't** add shadows or gradients as decoration.
- **Don't** let motion block scrolling.
- **Don't** animate the headline, the text, or the main action.
