/*
 * ESTE ES TU PROXY SEGURO (API Route de Lovable)
 *
 * Cómo funciona:
 * 1. El frontend (index.html) llama a esta ruta en '/api/gemini'.
 * 2. Esta función (corriendo en el servidor de Lovable) recibe la solicitud.
 * 3. Obtiene tu API KEY secreta de las "Variables de Entorno" de Lovable.
 * 4. Llama a la verdadera API de Google CON la clave secreta.
 * 5. Devuelve la respuesta de Google a tu frontend.
 *
 * Resultado: Tu API Key NUNCA se expone en el navegador.
 */

// Usamos el formato de handler de Vercel/Lovable (req, res)
export default async function handler(req, res) {
    // 1. Asegurarnos de que sea una solicitud POST
    if (req.method !== 'POST') {
        res.setHeader('Allow', ['POST']);
        return res.status(405).end('Method Not Allowed');
    }

    // 2. Obtener la API Key de las variables de entorno (seguro)
    // Deberás configurar esto en Lovable (ver Paso 4 de la guía)
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        console.error("GEMINI_API_KEY no está configurada en Lovable.");
        return res.status(500).json({ error: "API Key no configurada en el servidor." });
    }

    // 3. Obtener el 'body' (el payload) que envió el frontend
    // Lovable ya parsea el JSON por nosotros.
    const frontendPayload = req.body;

    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    try {
        // 4. Llamar a la API de Google (como un servidor)
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            // Re-codificamos el payload para Google
            body: JSON.stringify(frontendPayload) 
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Error en la API de Google:", errorText);
            return res.status(response.status).json({ error: `Error en la API de Google: ${response.statusText}` });
        }

        const data = await response.json();

        // 5. Devolver la respuesta de Google al frontend
        return res.status(200).json(data);

    } catch (error) {
        console.error("Error en la API route:", error);
        return res.status(500).json({ error: error.message });
    }
}
