const loadMediaPipeModels = async () => {
    const faceMesh = await import('@mediapipe/face_mesh');
    const hands = await import('@mediapipe/hands');

    const faceMeshModel = new faceMesh.FaceMesh({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
        }
    });

    const handsModel = new hands.Hands({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
        }
    });

    return { faceMeshModel, handsModel };
};

export { loadMediaPipeModels };