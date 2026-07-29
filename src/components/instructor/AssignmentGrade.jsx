import { useState, useRef } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

const AssignmentGrade = ({ assignment }) => {

  const [message, setMessage] = useState('');
  const [grades, setGrades] = useState([]);
  const dialogRef = useRef();

  const editOpen = () => {
    setMessage('');
    setGrades([]);
    fetchGrades(assignment.id);
    dialogRef.current.showModal();
  };

  const editClose = () => {
    dialogRef.current.close();
  };

  const fetchGrades = async (assignmentId) => {
    try {
      const response = await fetch(
        `${GRADEBOOK_URL}/assignments/${assignmentId}/grades`,
        {
          method: 'GET',
          headers: {
            'Authorization': sessionStorage.getItem('jwt'),
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setGrades(data);
      } else {
        setMessage(data);
      }
    } catch (err) {
      setMessage(err);
    }
  };

  const handleScoreChange = (gradeId, score) => {
    setGrades(
      grades.map((grade) =>
        grade.gradeId === gradeId
          ? {
              ...grade,
              score: score === '' ? null : Number(score),
            }
          : grade
      )
    );
  };

  const saveGrades = async () => {
    const invalidScore = grades.some(
      (grade) =>
        grade.score !== null &&
        (grade.score < 0 || grade.score > 100)
    );

    if (invalidScore) {
      setMessage('Scores must be between 0 and 100.');
      return;
    }

    try {
      const response = await fetch(`${GRADEBOOK_URL}/grades`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
        body: JSON.stringify(grades),
      });

      if (response.ok) {
        setMessage('Grades saved successfully.');
        fetchGrades(assignment.id);
      } else {
        const data = await response.json();
        setMessage(data);
      }
    } catch (err) {
      setMessage(err);
    }
  };

  const headers = [
    'gradeId',
    'student name',
    'student email',
    'score'
  ];

  return (
    <>
      <button id="gradeButton" onClick={editOpen}>
        Grade
      </button>

      <dialog ref={dialogRef}>
        <h3>{assignment.title} Grades</h3>

        <Messages response={message} />

        <table className="Center">
          <thead>
            <tr>
              {headers.map((header, index) => (
                <th key={index}>{header}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {grades.map((grade) => (
              <tr key={grade.gradeId}>
                <td>{grade.gradeId}</td>
                <td>{grade.studentName}</td>
                <td>{grade.studentEmail}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={grade.score ?? ''}
                    onChange={(event) =>
                      handleScoreChange(
                        grade.gradeId,
                        event.target.value
                      )
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button id="closeGradeButton" onClick={editClose}>
          Close
        </button>

        <button id="saveGradeButton" onClick={saveGrades}>
          Save
        </button>
      </dialog>
    </>
  );
}

export default AssignmentGrade;
