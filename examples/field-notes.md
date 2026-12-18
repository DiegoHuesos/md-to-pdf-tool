# Field notes

Temperature rose by 6 °C over two hours.

| Time  | Temperature |
| ----- | ----------- |
| 09:00 | 18 °C       |
| 10:00 | 21 °C       |
| 11:00 | 24 °C       |

![Temperature readings](temperature.png)

**Mean temperature**

```js
const mean = (18 + 21 + 24) / 3;
```

**Recording workflow**

```mermaid
flowchart LR
    A[Measure] --> B[Average]
    B --> C[Record]
```
