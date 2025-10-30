// Importamos las librerías que instalamos
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

// Creamos la app de Express
const app = express();

// Permitimos que se comuniquen el frontend y backend
app.use(cors());

// Le decimos al servidor que acepte datos en formato JSON
app.use(express.json());

// 👉🏽 Servimos los archivos de la carpeta 'public'
app.use(express.static('public'));

// Configuramos la conexión con la base de datos PostgreSQL
const pool = new Pool({
  user: 'postgres',        // tu usuario de PostgreSQL
  host: 'localhost',       // dirección del servidor
  database: 'mi_basedatos',// nombre exacto de la base
  password: '123',         // tu contraseña de PostgreSQL
  port: 5432,              // puerto por defecto
});

// Probamos que la conexión funcione
pool.connect()
  .then(() => console.log('✅ Conectado a la base de datos'))
  .catch(err => console.error('❌ Error conectando a la base de datos:', err));

// =====================================================
// 🧱 RUTA DE PRUEBA PARA VER SI EL SERVIDOR ESTÁ ACTIVO
// =====================================================
app.get('/', (req, res) => {
  res.send('Servidor funcionando correctamente 🚀');
});

// =====================================================
// 🧩 RUTA PARA REGISTRAR USUARIOS
// =====================================================
app.post('/registrar', async (req, res) => {
  const { nombre, correo, contraseña } = req.body;

  try {
    // Guardamos los datos en la tabla 'usuarios'
    const result = await pool.query(
      'INSERT INTO usuarios (nombre, correo, contraseña) VALUES ($1, $2, $3) RETURNING *',
      [nombre, correo, contraseña]
    );

    // Respondemos con un mensaje de éxito
    res.json({ mensaje: 'Usuario registrado correctamente', usuario: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error registrando usuario' });
  }
});

// =====================================================
// 🔐 RUTA PARA INICIAR SESIÓN (LOGIN)
// =====================================================
app.post('/login', async (req, res) => {
  // Capturamos lo que envía el formulario
  const { correo, contraseña } = req.body;

  try {
    // 1️⃣ Verificamos si el correo existe en la tabla 'usuarios'
    const result = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);

    if (result.rows.length === 0) {
      // Si no hay ningún usuario con ese correo
      return res.status(400).json({ mensaje: 'Usuario no registrado. Por favor regístrate.' });
    }

    // 2️⃣ Si lo encuentra, comparamos la contraseña
    const usuario = result.rows[0];

    if (usuario.contraseña !== contraseña) {
      // Si la contraseña no coincide
      return res.status(401).json({ mensaje: 'Contraseña incorrecta.' });
    }

    // 3️⃣ Si todo está bien, mostramos mensaje de bienvenida
    res.json({ mensaje: `Bienvenido ${usuario.nombre}!` });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ mensaje: 'Error interno del servidor.' });
  }
});

// =====================================================
// 🚀 INICIAMOS EL SERVIDOR
// =====================================================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
