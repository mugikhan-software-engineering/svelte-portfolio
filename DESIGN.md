---
name: Mugi Khan
description: A toy-brick instruction booklet that builds the visitor's shop.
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
  parts-box:
    backgroundColor: '{colors.white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.box}'
---

# Design System: Mugi Khan

## Overview

**Creative North Star: "The Building Instructions"**

The site looks like the booklet inside a box of toy bricks. Each section is one flat page of colour. Brick models carry the pictures, and large numbers show the order.

**Key Characteristics:**

- One flat colour fills each section.
- Isometric bricks with navy outlines are the only illustration.
- One rounded typeface does every job, at weights 500, 700, and 900.

## Colors

The palette is toy-box primaries with a navy outline colour.

### Primary

- **Red**: the main action, roofs, and awnings.
- **Sky**: the page ground, the header, and the first section.

### Secondary

- **Yellow**: the story section, and focus rings on dark grounds.
- **Green**: the services section and base plates.
- **Blue**: the contact section.

### Neutral

- **Ink**: text, outlines, and the footer.
- **Muted**: placeholder text.
- **White**: the experience section, form fields, and boxes.

**The Red Button Rule.** Use the red button only for a main action.

## Typography

**Display and body font:** M PLUS Rounded 1c, self-hosted. Its round ends match the studs.

### Hierarchy

- **Display**: the page headline.
- **Headline**: section titles.
- **Numeral**: years and step numbers.
- **Title**: headings inside a section.
- **Lede**: story text and introductions.
- **Body**: running text, held to 42rem or less.

## Layout

Sections run the full width with a shared gutter. Two-column layouts start at 900px. The story also uses two columns on a phone held sideways. On narrow screens the shop stays under the header while the steps pass below it.

## Elevation & Depth

There are no shadows. Depth comes from the brick drawing: a full-colour top, a left face at 86% brightness, and a right face at 68%.

## Shapes

Controls have a 12px radius and a 3px outline. Boxes have an 18px radius and a 4px outline. Bricks have sharp corners and round studs.

## Components

### Buttons

Solid red with heavy white text. Hover darkens the red. A press moves the button down 3px. The button darkens while a message is sending.

### Inputs

White with a navy outline. Errors appear only after the visitor tries to send. The outline turns to the error colour, and a message appears below.

### Choices

A radio group drawn as outlined boxes. The selected box turns yellow.

### Navigation

Plain bold links with a thick underline on hover. Below 768px a menu button opens a full-width list.

### Brick model

`BrickModel` draws a list of bricks from `src/lib/bricks.ts` as SVG. List the bricks from back to front, and from bottom to top.

## Do's and Don'ts

### Do:

- **Do** build new illustrations from `BrickModel`.
- **Do** keep the finished shop visible with reduced motion and without JavaScript.

### Don't:

- **Don't** use the LEGO name, logo, or figures.
- **Don't** add shadows or gradients.
- **Don't** let motion block scrolling.
