# Pour-over coffee

Start with **one gram of coffee for every 16 grams of water**. If the cup tastes a little thin, try a finer grind before adding more coffee.

## Pick a batch size

| Brew | Ground coffee | Water | First pour |
| --- | ---: | ---: | ---: |
| Small cup | 15 g | 240 g | 30 g |
| Travel mug | 24 g | 384 g | 48 g |
| Two cups | 30 g | 480 g | 60 g |

> The first pour is part of the total. Give the coffee 30 seconds to bloom.

## Scale the recipe

```js
function brew(grams) {
  return { coffee: grams, water: grams * 16, firstPour: grams * 2 };
}
```
