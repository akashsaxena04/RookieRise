class AIService {
    static task = 'feature-extraction';
    static model = 'Xenova/all-MiniLM-L6-v2';
    static instance = null;

    static async getInstance(progress_callback = null) {
        if (this.instance === null) {
            const { pipeline } = await import('@xenova/transformers');
            this.instance = await pipeline(this.task, this.model, { progress_callback });
        }
        return this.instance;
    }

    /**
     * Generates a normalized 384-dimensional vector embedding for a given text.
     */
    static async generateEmbedding(text) {
        if (!text || text.trim().length === 0) return [];
        
        try {
            const extractor = await this.getInstance();
            const output = await extractor(text, { pooling: 'mean', normalize: true });
            return Array.from(output.data);
        } catch (error) {
            console.error("Error generating embedding:", error);
            return [];
        }
    }

    /**
     * Computes the cosine similarity between two normalized vectors.
     * Since vectors are normalized (magnitude of 1), dot product == cosine similarity.
     */
    static cosineSimilarity(vecA, vecB) {
        if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) return 0;
        let dotProduct = 0;
        for (let i = 0; i < vecA.length; i++) {
            dotProduct += vecA[i] * vecB[i];
        }
        // Ensuring result is strictly between 0 and 1 just in case of float precision issues
        return Math.max(0, Math.min(1, dotProduct));
    }
}

module.exports = AIService;
