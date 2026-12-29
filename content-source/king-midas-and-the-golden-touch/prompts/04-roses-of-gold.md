# 04 · Rosas de ouro — O Rei Midas e o Toque de Ouro

- **Anexos:** `garden-base.png`, `cover.png` e `the-king-who-loved-gold.png`.
- **Entrega:** PNG horizontal 4:3 em `content-source/king-midas-and-the-golden-touch/originals/roses-of-gold.png`.

## Copie e cole no ChatGPT

```text
Create one illustration for a children's picture book, landscape 4:3.

Image 1 is the garden terrace. Use it EXACTLY as the background: same camera, same doorway, columns, door, table with white cloth, two chairs, tiles, wall, river, hills and sky. Images 2 and 3 are only references for the faces, hair, clothes and art style.

Soft watercolor and gouache storybook illustration on fine-grain warm paper, delicate dark-brown pencil outlines, rounded friendly shapes, warm Mediterranean light. The world is full of clear colors (deep purple, cornflower blue, rose red, leaf green, sky blue); anything that has turned into gold loses all its own colors and becomes one uniform, smooth, shiny yellow gold. Original character designs for this book, not based on any film, cartoon or game.

KING MIDAS: a man about forty-five years old, medium height and a little round, warm light-olive skin, short curly brown hair with gray at the temples, a short neat brown beard with a few gray hairs, thick eyebrows, brown eyes. He wears a plain gold crown (a smooth band with pointed tips ending in small round balls, no jewels), a long deep-purple tunic with elbow-length sleeves and a plain round neckline, reaching mid-calf, a wide dark-red cloth sash around the waist with no hanging ends, and simple brown leather sandals. No cape, no pockets, no buttons, no jewelry other than the crown.

MARIGOLD: a girl about seven years old, warm light-olive skin, round face, big dark-brown eyes, long dark-brown curly hair down to the middle of her back. She wears a knee-length cornflower-blue dress with short puffed sleeves and thin white trim around the neckline, the sleeve cuffs and the hem, and simple brown sandals. No belt, no waistband, no ribbons, no pockets, no jewelry.

Morning. KING MIDAS stands in the RIGHT half, in profile turned to the RIGHT toward the rose bushes, laughing with joy. He reaches out with his RIGHT arm (the arm nearer to us) and touches one red rose with the tip of his index finger, the other fingers curled, back of the hand toward us. His left arm hangs relaxed behind him. The rose bushes he has already touched (in the back and the middle) are completely uniform shiny gold; the bushes at the far right that he has not touched yet are still red, pink and green, and gold is spreading from his finger. MARIGOLD stands on the LEFT near the doorway, turned to the right toward the roses, crying, mouth open, with BOTH hands closed into small fists rubbing her eyes.

Every person has one head, two arms and two legs; no extra, fused or floating limbs. Every human hand has four fingers and one thumb. No text, letters, border or signature.
```

## Correção aplicada

A versão do gerador (`originals/roses-of-gold-v1.png`) tinha um contorno dourado em volta de Marigold, uma faixa branca na cintura e a mão esquerda de Midas com o lado trocado. O fundo em volta da menina voltou ao `garden-base.png` (`originals/roses-of-gold-fundo.json` e `roses-of-gold-faixa.py`, que também tira a faixa). O braço esquerdo veio de um segundo pedido ao gerador (`roses-of-gold-mao-doadora.png`, só a área da máscara `roses-of-gold-mao-mascara.png`): punho frouxo, polegar na frente.

Na revisão, o responsável apontou que essa mão estava ao contrário (era uma mão direita no braço esquerdo) e refez a mão no Gemini (Google), a partir de `originals/roses-of-gold-v2.png`. Só a mão foi aproveitada (`originals/roses-of-gold-mao-externa.py`, doadora `roses-of-gold-mao-doadora-externa.jpg`, máscara `roses-of-gold-mao-externa-mascara.png`): aberta e relaxada, como a de quem caminha. Prompt preparado para o pedido:

```text
Edit this children's storybook illustration. Change only one thing: the king's LEFT hand, at the end of the arm behind him, on the left side of the picture, in front of the chair. It is wrong now: a closed fist drawn as if he were facing us.

The king is facing RIGHT and stepping forward, and this arm swings back. Redraw the hand so it hangs naturally, like the rear hand of a person walking:
- relaxed and slightly open, not a fist, not holding or pinching anything;
- palm turned towards his body, so we see mostly the back of the hand;
- fingers close together, pointing down and a little backwards, gently curved;
- thumb at the front of the hand (the right side, where he is facing), resting close to the index finger;
- four fingers and one thumb, with a relaxed wrist that follows the line of the forearm.

Use the attached photo ONLY as a reference for how the hand hangs. The man in it walks to the left, so mirror the pose: the king faces right.

Keep the same art style, outlines, skin colour and hand size. Do not change anything else: face, clothes, sash, chair, girl, flowers or background. Keep the same 4:3 format and resolution. No text or watermark.
```
