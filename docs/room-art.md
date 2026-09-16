# 房間背景製作紀錄

- 工具：內建 image_gen（編輯既有背景）。
- 原圖：`public/room.png`，保留不覆寫。
- 新背景：`public/room-cozy-v2.png`。
- 地毯：`src/RoomRug.jsx` 的 3D 編織地毯，与貓咪共用原點和地面高度。
- 幾何與貼圖模型檔未再修改；坐姿和睡姿的底部以模型原始邊界對齊地面。

## 完整提示詞

Use case: precise-object-edit. Edit target: attached existing room background for a cozy 3D orange-kitten game. Keep the warm cream plaster walls, honey oak wood floor, soft sunlight from the left window, gentle high quality cozy 3D rendered aesthetic and straight-on camera. Enrich the room tastefully: a low oak cabinet on the far left beneath the window with two books and a small ceramic vase, a small wall shelf with a trailing plant and tiny ceramic ornaments, two small framed botanical prints on the back wall, and on the far right a woven toy basket with yarn balls beside a soft sage cushion and a low cat scratching post. Keep objects around the edges, enough airy empty wall in the central region. CRITICAL remove the existing circular rug entirely, replacing it with uninterrupted matching wood floor. No rug, no carpet anywhere: a real 3D rug will be rendered in the game later. No cat, no animals, no text, no UI. The bottom 40 percent of the image should be open wood floor, the wall-floor boundary around 58 percent height. Center floor clear and uncluttered for the game character and rug. Landscape 1536x1024, fill all four corners without rounded borders.
