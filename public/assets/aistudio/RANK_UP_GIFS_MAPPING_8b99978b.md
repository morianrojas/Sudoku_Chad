# Mapeo de Links `RANK_UP_GIFS` a Archivos Locales (`1.gif` – `55.gif`)

Este documento vincula cada URL externa de `export const RANK_UP_GIFS: string[]` en [`data/gameData.ts`](data/gameData.ts#L86-L148) con su archivo `.gif` correspondiente para reemplazarlos al subir los archivos adjuntos en Google AI Studio.

## Reglas para el reemplazo
- Reemplazar cada URL de la lista por la ruta local que corresponda al archivo subido (`1.gif` hasta `55.gif`).
- **Omitidos (no reemplazar):** las 6 entradas existentes de `"/assets/aistudio/gohan_grito_2f2eb500.mp4"` (líneas 127–132 de `data/gameData.ts`), ya que son archivos locales del proyecto.
- **Nota adicional:** si en `data/gameData.ts` (o en otros proyectos) existen conjuntos como `RANK_UP_SAJAYIN7_GIFS`, `RANK_UP_X3_KAMEHA_GIFS`, `RANK_UP_GOHAN_CELL_GIFS` o `RANK_UP_VEGETA_TRANS_GIFS` que reutilizan exactamente alguna de estas mismas URLs, conviene actualizarlas también con su nuevo archivo local equivalente para mantener la asociación de sonidos.

## Lista de asignación (`1.gif` – `55.gif`)

```text
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExdmFhbHAyZnJyNDgxcmd6ZjNyMDE4ajJzN2R2YWFmd2xnbm9rZnNxZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Iu5oAV0cVffQk/giphy.gif" - 1.gif
"https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExcWJrZjYxZG96em95ZHJuZzQ2YTF5bTZkYXFrdnV2NmZ6Z3V4cDJoZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/OLttDMld7FPe8/giphy.gif" - 2.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExdGJ0OHNzbnM0ampkdTduNTQyemJuazA2eGw1Z2RrdzdweWN4M3V5cyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/KNaHmmrUBUWME/giphy.gif" - 3.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExOGloOXphOXhxM2JiaXNrYTg1eGVmNnFiNnlsdjNuc3ZmZXBrZTR3cCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/kn8JiOi66qJgs/giphy.gif" - 4.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExOGpqZm9pa3diZmlwdjJ0YW1zZWhqYnJreXR5Y2ozM25ldGtjejE3YyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/58Uc01V78x1Uk/giphy.gif" - 5.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExNDFzeTc4bXI3M3N3c3o3MHl1Mmc1NnNsNG5meTZjMXM1aXh2c3h5dyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/7VxvaukLmaCWI/giphy.gif" - 6.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExczE0NnlkbmZ2bWQ3MTZvazhieWlrMWp6NHluN3QwNGdoazVheXZ0eiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/qjBzptUFOCeyY/giphy.gif" - 7.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExOGh5eTY3aDdhanJjemMxNXh2MDI1a2IwM21xNTdxeWVkN2w1OWlmMyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3ohze2Pewc9VRVJkuA/giphy.gif" - 8.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExb2dwaTg3cjRscDg4NzhlMXEzdzIyNTA0aTR1eDcwajVkNzJtZmI5diZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/F2aE1bfCQl7IA/giphy.gif" - 9.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExeG1kMGcybW5oMTUyMTQ2MnNidTRqb3I1cGo5Z2c4cDgyNGxkd2JpdCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ur8JnxGgsez8Q/giphy.gif" - 10.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExem14ejNkMXZ3d2ZnanY5ZzJwbW4wM2VoN2JjMXRiM3ZlaWtuY2FjdiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/v1yiPQCjfH559zeUvq/giphy.gif" - 11.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExcDRiZDdoNzJnZW1iZXJtOG9lY3kyeHBkaHByNzhzdnE0OGZ6NTg2YyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/XGBAmjqA0RJyU/giphy.gif" - 12.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExbWI4N2t3eXNtZW5vejhlZW95eDh1c3UzODYybm11N3VkMWI4Y2tzYyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Fnq53a9jm1m5W/giphy.gif" - 13.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExamU1OXpwMXF6dDBmM21nOHE1cG96Z2NkcGU4MzQ2NGJ1bDhjbjVpeCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/fRFNQ4YC5xWPS/giphy.gif" - 14.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExYmswYWI1aTcxOWJuZmhodzQ2dHVubDdtZWVleXNydTFqcHoxdng2YiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/fFDi3RORXxZl5VNI3y/giphy.gif" - 15.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExdm9keXNmY2ZlYmhoZHAyN3V1aGM1enBybHN3dWVjMnpiZWlhOGJtMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/v1yiPQCjfH559zeUvq/giphy.gif" - 16.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExOXF0OWF0cGM3bnh4Ymx1aHZmd3pqZ2Nha3k4a2x1YnV0NjVkbmV5ZCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/gMB5jsWrUCun1Vyxhk/giphy.gif" - 17.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExdnV1ZWR3bmlqb2ZkNzRyY3YyeXNwdXY2azYxb3lja3FhaTQ2ZjQ5bSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/wcY8khZDRnFss/giphy.gif" - 18.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExZDUxYXU5dTVobDR3NjB6ZTdlaGszZnk3ZndjOW52MmdlbHVxOTBsZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/848I4N2UtgQRa/giphy.gif" - 19.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExb2ViaG5tczVwNnE4dGVxMWFmdjQ5YWtyN2ZzYzV0OW1sbDUwbW1ociZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Kqffsuchuki2s/giphy.gif" - 20.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExbGxpbm9ma3g0eWtwbGRqbnNsbHE0cXFxeHRlOWk5M3JyNG5taWRobyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ZuHYyLfbWpPeo/giphy.gif" - 21.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExemJ3a3JuaXNmcnBqZDB1Y3kxN2tvbWQxem43NHl5Z2NxbGJ1MXVuYyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/mXz3v0UdjrNTO/giphy.gif" - 22.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExcWlwOXE2aWN2cjh3NnF4cnMyZndhMDVpOGV4NXl0aWwzYTgwN3NndiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/LdzYJipCrdJqU/giphy.gif" - 23.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExNDZocjZ5MWVrcXd6dXdxNXN4MzY0aDd1YWxpd3c0YjdtcjA4dzZycyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/do0xfdH2Ssh56/giphy.gif" - 24.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExN25xbHBhd2VnZ3Z0eHBlbzZxeGx3a3BxcjdlczA5NzN2d3FubHNvZCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/rbBkfjBwcZkJO/giphy.gif" - 25.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbDNyNmYzNDVnN29nYTJzODMwMGpxODJraHBiMjR1ajh4Z3R4YXFpOCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l4GomTccooD6M/giphy.gif" - 26.gif
"https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExeGQ4cG9oNTYyOWZ3N3JwMHJ2aWZqcm9iMTczZDg1MW1mY3JvaHhtdCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/XlM7J1gbWvjos/giphy.gif" - 27.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExdGwyeHZrcHV0NmxqOXF4ZHNicGkwcGp5c3o2dHB0Z3Y1bmp4bTZ6MCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/t7jzGb5JT0B2D7w771/giphy.gif" - 28.gif
"https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExOGh2dWVkMnIxdDVxd2RhNGU4NnVpNW1nY2U2NnFsaWhhamJneTFlciZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/fWgwBq6OGY1kPjCqDP/giphy.gif" - 29.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExMjZvazZtcWdpc3I3MXN0bXFhZ2FyYXRxb2xhaHd4enBndGNvaG42MCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/8L0T4WZWActpZhAS2h/giphy.gif" - 30.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExaHgycm5wY2RoaHJtbjM4YTJ2aXFvN3h6NzlpOW0wZDF0ZzhweGowbiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/dJHaTbNQOjYMWdHSTG/giphy.gif" - 31.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExZ2ZrMWMxenNmdXpkcTFkazQ5ZDlkYTFrNWF0aWw4eXNhaDkwNjdwNSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/dFhhNrjqikhC8/giphy.gif" - 32.gif
"https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHFrNDFsMjBndzNyc2t5MHJtODhsNWo5MXd0bzU3NHExdHhpM3RlMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ueISkGMBeb5kI/giphy.gif" - 33.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExZmg4Y2ZjZmczbzE3eHF2czlkcW94Z2tmZ3hsc2ZoNXc5NGJjbHltMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/3l0yWAuK014di/giphy.gif" - 34.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExdWczbzJ6bmwxOWUxNWpheTI1MHkyZHFiZWV2bnMzYzEwNDhiY2FqZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/8RWjadE23KFyw/giphy.gif" - 35.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExeGlvdzc2MXg1cGl3eWw5ZjhsbTE0ZGNxZHhpcTRyNzhnaWR2MmhyYSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/lWinKsfTai2Bi/giphy.gif" - 36.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHRjZnhzbjBoa3JtMjJjam9yYW94c3N3Njl4b29odHd5NHZsNGhlbCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/kn8JiOi66qJgs/giphy.gif" - 37.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExYWxnN2o5bnJ5eml6aGNsbGNxM29icGg3cDUxaGVjaXAxN3BqdHNuMCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/o3zAddWekLobWrFGrV/giphy.gif" - 38.gif
"https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExM2c0aTYxMTFmamxjNHZlM2tjZWR6ZDcxNm53N3huYm1kcGNqb2hseiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/A00IVuIaftETlGMhAq/giphy.gif" - 39.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExbmcxOWhnNHhiOGF1dGR6OXB2MjB1dWp4NDJkM20yZWozaXAzbXU0NCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/cG9ZsB2efsb7KH9sdv/giphy.gif" - 40.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExbzM2anBrcHhyaWNzMWVmZG56dWtwczM5dGl2ZHcwa3plaHJidzFnNCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/421X0KMsZcy2XQZ6kC/giphy.gif" - 41.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExMzU2Z3dxOXFmZ3JpenkzZXRrY2V0NXh2ZnptamgxZms3dGIycXR1NCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/w1HvP1UoXDsdQUxEpj/giphy.gif" - 42.gif
"https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExcXFxZWh6bXFvdjRlbjdibWZvbDR4anN2eG02ZmEycnVjZHl6c2dkZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/MNzgfUdRYh2PtCtx3i/giphy.gif" - 43.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExam1odDhyYWE1NGZ4dWN0dmF2NmNlbmQzaXVteG4xcXhjbGEycmZuNiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/lPMmbzvhCT2aELth9y/giphy.gif" - 44.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHFmcGxwZTcyNGtiOGNieTB0NHJuc2t1aWNoemhtdGpqOGwydG13YyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/wNJGCl9Z52r2Etyp6h/giphy.gif" - 45.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExOG9mOG13ZzMycDBicnRpZ2ZhNnBuaDA2czFiaDhwNm12Y3J4NnBtZSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Zx0Gzud3Wqzbq/giphy.gif" - 46.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExcnM5djQzb3Q0NG53MG83c3N6Zzhma3poMWxmYWM2bzExZnFtZWk0aSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/iZpxtdURKd5LO/giphy.gif" - 47.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExbThwaXBqa2E1eXZ6dmpwNndhc3VybXR4MWtudW10ZDNpenI0NHprYSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/biV8uziFIQCyI/giphy.gif" - 48.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExdHJnZGwydjBzNGI5eXQycnF1dDZ1cngzbHpjYnVtdXg0ZnFnZGxtYiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/v2nG3hjkGlOuY/giphy.gif" - 49.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExbjR5MXo2eDJvcTF1NWM3enNtYm04Z3ZxZDUzdHFmcW8xcnBvODJ1ciZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ixYRj3H9HOzWE/giphy.gif" - 50.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExenZkcGE1Z25jMHhsdGZoazB0MW5xOGtpaGlvYTNoeHUzN2RyMmgwbyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/JDXBQaQynNKBNFLsk9/giphy.gif" - 51.gif
"https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExcDU2eGh4Z284aWVreWZhOWR1NmJyc3Z3ZXd2c2dqMWp2cmxkZGF6ciZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/EjLTU9HAnnskywtJ9j/giphy.gif" - 52.gif
"https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExZWF4bnV0N2dkdXZxYm9oY2c1aWdjNXdlZnVxbTh1Zmhvemx0NzRydyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/fxnEiGnEp5uzr67cwE/giphy.gif" - 53.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExenN1cXpuaHh6cnIxNnF1enZvOHNnMnI2MjBncDVsM2N6NHd2YjNwZyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l4GomTccooD6M/giphy.gif" - 54.gif
"https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExZXBqN2hrYmdocmNwazN0ajdiNWoxam1lbjQ1cXVjd3F1emtweTkzeCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/do0xfdH2Ssh56/giphy.gif" - 55.gif
```
