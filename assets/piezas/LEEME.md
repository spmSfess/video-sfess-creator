# Piezas electrónicas reales (para la escena `circuit`)

Vista de protoboard de la librería oficial de Fritzing (github.com/fritzing/fritzing-parts), licencia **CC BY-SA 3.0**: al usarlas en un video, la escena muestra "Piezas: Fritzing (CC BY-SA)".

| Pieza | Archivo de Fritzing |
|---|---|
| raspberry-pi-zero | core/Raspberry_Pi_Zero_1.fzp |
| raspberry-pi-3 | core/Raspberry Pi 3.fzp |
| servo | core/servo.fzp |
| motor-dc | core/dc_motor.fzp |
| lipo | core/sparkfun-electromechanical-lipo-outline-2000.fzp |
| regulador-lm2596 | core/RioRand_LM2596_…_1.fzp |
| driver-motores | core/Dual_VNH2SP30_Motor_Driver_…_2.fzp |
| pca9685 | Adafruit: PCA9685 PWM Servo Breakout (controlador de 16 servos por I2C) |
| convertidor-nivel | Adafruit: 4-channel I2C-safe Logic Level Converter (3,3 V ↔ 5 V) |

Agregar otra: `python3 scripts/pieza.py --buscar "texto"` (Fritzing) o `python3 scripts/pieza.py --adafruit --buscar texto` (Adafruit) y `python3 scripts/pieza.py "<archivo>.fzp" --como <nombre>`. Cada `.json` trae los pines con su posición y descripción (p. ej. `"pin 2": [x, y, "5V Power"]`); en la escena puedes nombrar un pin por su nombre o su descripción (`pi:5V`, `pi:GND`, `pi:GPIO18`).
Si una pieza no existe en Fritzing (un variador de coche RC, una batería específica), usa una pieza `"kind":"box"` con nombre y pines propios.
