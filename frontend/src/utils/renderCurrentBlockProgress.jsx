export const renderCurrentBlockProgress = (exerciseCount) => {
    const currentBlock = Math.floor(exerciseCount / 13) + 1;
    console.log(exerciseCount);
    const blockStart = (currentBlock - 1) * 13;
    const lessonsCompleted = Math.min(2, Math.max(0, exerciseCount - blockStart));
    const exercisesCompleted = Math.min(10, Math.max(0, exerciseCount - blockStart - 2));
    const testCompleted = Math.min(1, Math.max(0, exerciseCount - blockStart - 12));
  
    return (
      <section className="statsSection">
        <h3>Jesteś w bloku {currentBlock}</h3>
        <p>Lekcje teoretyczne: {lessonsCompleted} / 2</p>
        <p>Ćwiczenia: {exercisesCompleted} / 10</p>
        <p>Test: {testCompleted} / 1</p>
      </section>
    );
  };