import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom'
import { confirmAlert } from 'react-confirm-alert'; // Import
import 'react-confirm-alert/src/react-confirm-alert.css'; // Import css
import { GRADEBOOK_URL } from '../../Constants';
import AssignmentAdd from './AssignmentAdd';
import AssignmentUpdate from './AssignmentUpdate';
import AssignmentGrade from './AssignmentGrade';
import Messages from '../Messages';

const AssignmentsView = () => {

  const [assignments, setAssignments] = useState([]);
  const [message, setMessage] = useState('');

  const location = useLocation();
  // location.state is null if the user navigates directly to /assignments
  const { secNo, courseId, secId } = location.state ?? {};


  const fetchAssignments = async () => {

    try {
      const response = await fetch(`${GRADEBOOK_URL}/sections/${secNo}/assignments`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': sessionStorage.getItem("jwt"),
          },
        }
      );
      if (response.ok) {
        const data = await response.json();
        setAssignments(data);
      } else {
        const body = await response.json();
        setMessage(body);
      }
    } catch (err) {
      setMessage(err);
    }
  }

  useEffect(() => {
    if (secNo) {
      fetchAssignments();
    } else {
      setMessage('No section selected.  Return Home and select a section.');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteAssignment = async (assignmentId) => {
    try {
      const response = await fetch(`${GRADEBOOK_URL}/assignments/${assignmentId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': sessionStorage.getItem("jwt"),
          },
        }
      );
      if (response.ok) {
        setMessage('assignment deleted');
        fetchAssignments();
      } else {
        const body = await response.json();
        setMessage(body);
      }
    } catch (err) {
      setMessage(err);
    }
  }

  const onDelete = (assignment) => {
    confirmAlert({
      title: 'Confirm to delete',
      message: 'Do you really want to delete assignment ' + assignment.title + '?',
      buttons: [
        {
          label: 'Yes',
          onClick: () => deleteAssignment(assignment.id),
        },
        {
          label: 'No',
        },
      ],
    });
  }

  const headers = ['id', 'Title', 'Due Date', '', '', ''];

  return (
    <div>
      <h3>{courseId}-{secId} Assignments</h3>

      <Messages response={message} />

      <table className="Center">
        <thead>
          <tr>
            {headers.map((header, idx) => (<th key={idx}>{header}</th>))}
          </tr>
        </thead>
        <tbody>
          {assignments.map((assignment) => (
            <tr key={assignment.id}>
              <td>{assignment.id}</td>
              <td>{assignment.title}</td>
              <td>{assignment.dueDate}</td>
              <td>
                <AssignmentUpdate editAssignment={assignment} onClose={fetchAssignments} />
              </td>
              <td>
                <AssignmentGrade assignment={assignment} />
              </td>
              <td>
                <button id="deleteAssignmentButton" onClick={() => onDelete(assignment)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <br />

      <AssignmentAdd secNo={secNo} courseId={courseId} secId={secId} onClose={fetchAssignments} />
    </div>
  );
}

export default AssignmentsView;
