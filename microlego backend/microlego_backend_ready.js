// Backend mínimo en Node.js para MICROLEGO
// Funciona con SumUp Checkout API

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Tus productos con stock (simplificado)
let productos = [
  { id: 1, nombre: 'Guerrero Espacial', precio: 12.99, stock: 5 },
  { id: 2, nombre: 'Caballero Medieval', precio: 10.99, stock: 3 },
  { id: 3, nombre: 'Explorador Aventurero', precio: 11.49, stock: 2 }
];

// Endpoint para crear pago
app.post('/crear-pago', async (req, res) => {
  const { productosSeleccionados } = req.body;

  // Calcular total
  let total = 0;
  productosSeleccionados.forEach(p => {
    const producto = productos.find(prod => prod.id === p.id);
    if (producto && producto.stock >= p.cantidad) {
      total += producto.precio * p.cantidad;
    } else {
      return res.status(400).json({ error: 'Stock insuficiente' });
    }
  });

  try {
    const response = await axios.post('https://api.sumup.com/v0.1/checkouts', {
      checkout_reference: `MICROLEGO_${Date.now()}`,
      amount: total.toFixed(2),
      currency: 'EUR',
      merchant_code: 'TU_MERCHANT_CODE', // reemplaza con tu merchant code
      payment_type: 'card',
      return_url: 'https://microlego.es/confirmacion'
    }, {
      headers: {
        'Authorization': 'Bearer sup_sk_LTw18U5si6T01zVMMxD7dukhd12o5y35X',
        'Content-Type': 'application/json'
      }
    });

    res.json({ checkout_url: response.data.checkout_url });

  } catch (err) {
    console.error(err.response?.data || err);
    res.status(500).json({ error: 'Error creando el pago' });
  }
});

app.listen(3000, () => console.log('Backend MICROLEGO corriendo en http://localhost:3000'));
