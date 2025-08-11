import React, { useState } from 'react';
import { Sparkles, Clipboard } from 'lucide-react'; // Usamos lucide-react para los íconos de chispas y portapapeles

const App = () => {
    // Definimos los estados para la aplicación
    const [userIdea, setUserIdea] = useState(''); // Idea inicial del usuario
    const [generatedPrompt, setGeneratedPrompt] = useState(''); // Prompt generado por la IA
    const [loadingPrompt, setLoadingPrompt] = useState(false); // Estado de carga para generar el prompt
    const [error, setError] = useState(''); // Estado para manejar errores
    const [copied, setCopied] = useState(false); // Estado para mostrar el mensaje de "Copiado"

    // Estilo del botón principal
    const buttonClass = "px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2";
    // Estilo para el botón secundario (copiar)
    const secondaryButtonClass = "px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg shadow-md transition-all duration-300 flex items-center justify-center space-x-2 text-sm";
    
    // Un componente de spinner simple para reemplazar react-loader-spinner
    const Spinner = ({ size = 'h-6 w-6', color = 'border-white', ariaLabel = 'Cargando...' }) => (
        <div
            className={`animate-spin rounded-full ${size} border-4 border-t-transparent ${color}`}
            role="status"
            aria-label={ariaLabel}
        ></div>
    );

    // Función para manejar la llamada a la API de Gemini
    const callGeminiApi = async (prompt, model) => {
        try {
            const apiKey = ""; // La API Key será proporcionada por el entorno
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

            const payload = {
                contents: [{
                    parts: [{ text: prompt }]
                }],
            };

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error de la API: ${response.statusText} - ${errorData?.error?.message || 'Error desconocido'}`);
            }

            const result = await response.json();
            
            // Verificamos y extraemos la respuesta de la IA
            if (result.candidates && result.candidates.length > 0 &&
                result.candidates[0].content && result.candidates[0].content.parts &&
                result.candidates[0].content.parts.length > 0) {
                const text = result.candidates[0].content.parts[0].text;
                return text;
            } else {
                throw new Error("Respuesta de la API con formato inesperado.");
            }
        } catch (err) {
            console.error("Error al llamar a la API de Gemini:", err);
            setError(err.message);
            return null;
        }
    };

    // Función para generar un prompt optimizado
    const handleGeneratePrompt = async () => {
        if (!userIdea.trim()) {
            setError("Por favor, ingresa una idea para generar el prompt.");
            return;
        }

        setError('');
        setLoadingPrompt(true);
        setGeneratedPrompt('');

        const promptInstruction = `Actúa como un ingeniero de prompts experto. Tu tarea es tomar una idea inicial del usuario y convertirla en un prompt detallado, claro y efectivo que pueda ser ejecutado en un modelo de lenguaje grande. El prompt debe ser completo y no dejar ambigüedad. La idea del usuario es la siguiente: "${userIdea}". Devuelve únicamente el prompt final, sin ninguna explicación adicional.`;

        const newPrompt = await callGeminiApi(promptInstruction, "gemini-2.5-flash-preview-05-20");

        setLoadingPrompt(false);
        if (newPrompt) {
            setGeneratedPrompt(newPrompt);
        }
    };
    
    // Nueva función para copiar el prompt al portapapeles
    const handleCopyPrompt = () => {
        if (generatedPrompt) {
            // Seleccionamos el texto del textarea
            const textarea = document.getElementById('generatedPrompt');
            textarea.select();
            // Copiamos el texto al portapapeles
            document.execCommand('copy');
            // Mostramos un mensaje de éxito por 2 segundos
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    // Renderizamos la interfaz de usuario
    return (
        <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8 flex flex-col items-center">
            <div className="w-full max-w-4xl bg-gray-800 p-6 sm:p-10 rounded-xl shadow-2xl space-y-8">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-center text-blue-400">
                    Prompt-a-Prompt: Genera tu Prompt
                </h1>
                <p className="text-gray-400 text-center text-sm sm:text-base">
                    Introduce una idea y la IA la convertirá en un prompt optimizado para usar en cualquier modelo de lenguaje.
                </p>

                {/* Sección de entrada de idea */}
                <div className="space-y-4">
                    <label htmlFor="userIdea" className="block text-lg font-bold text-gray-300">
                        1. Tu Idea:
                    </label>
                    <textarea
                        id="userIdea"
                        rows="4"
                        value={userIdea}
                        onChange={(e) => setUserIdea(e.target.value)}
                        className="w-full p-4 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                        placeholder="Escribe tu idea aquí (Ej: 'una receta de galletas saludables')..."
                    ></textarea>
                    <button
                        onClick={handleGeneratePrompt}
                        className={buttonClass}
                        disabled={loadingPrompt}
                    >
                        {loadingPrompt ? (
                            <Spinner size="h-6 w-6" color="border-white" ariaLabel="Cargando..." />
                        ) : (
                            <>
                                <Sparkles size={20} />
                                <span>Generar Prompt</span>
                            </>
                        )}
                    </button>
                </div>
                
                {/* Sección de prompt generado */}
                <div className="space-y-4 mt-8">
                    <div className="flex justify-between items-center">
                        <label htmlFor="generatedPrompt" className="block text-lg font-bold text-gray-300">
                            2. Prompt Generado:
                        </label>
                        {generatedPrompt && (
                            <button 
                                onClick={handleCopyPrompt} 
                                className={secondaryButtonClass}
                            >
                                {copied ? (
                                    <span>¡Copiado!</span>
                                ) : (
                                    <>
                                        <Clipboard size={16} />
                                        <span>Copiar Prompt</span>
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                    <textarea
                        id="generatedPrompt"
                        rows="8"
                        value={generatedPrompt}
                        readOnly={true} // El usuario no puede editar el prompt generado
                        className="w-full p-4 rounded-lg bg-gray-700 text-gray-100 border border-gray-600 min-h-[10rem] resize-none"
                        placeholder="El prompt optimizado aparecerá aquí..."
                    ></textarea>
                </div>

                {/* Manejo de errores */}
                {error && (
                    <div className="bg-red-900 text-red-300 p-4 rounded-lg text-center font-semibold mt-4">
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
};

export default App;
