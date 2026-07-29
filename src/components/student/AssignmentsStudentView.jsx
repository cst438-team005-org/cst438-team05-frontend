import {useState} from 'react';
import {GRADEBOOK_URL} from '../../Constants';
import SelectTerm from '../SelectTerm';
import Messages from '../Messages';

const AssignmentsStudentView = () => {

  const [message, setMessage] = useState('');
  const [assignments, setAssignments] = useState([]);

  const fetchData = async ({year, semester}) => {
    console.log('Get Assignments clicked');
    console.log('Year:', year);
    console.log('Semester:', semester);

    try {
      const url =
          `${GRADEBOOK_URL}/assignments?year=${year}&semester=${semester}`;

      console.log('Request URL:', url);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Assignment data:', data);

        setAssignments(data);
        setMessage('');
      } else {
        const body = await response.json();
        console.log('Error response:', body);

        setMessage(body);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setMessage(err.message);
    }
  };

  const headers = ['Course', 'Title', 'DueDate', 'Score'];

  return (
      <>
        <h3>Assignments</h3>
        <Messages response={message}/>

        <SelectTerm buttonText="Get Assignments" onClick={fetchData}/>

        <table className="Center">
          <thead>
          <tr>
            {headers.map((header, idx) => (
                <th key={idx}>{header}</th>
            ))}
          </tr>
          </thead>
          <tbody>
          {assignments.map((assignment) => (
              <tr key={assignment.assignmentId}>
                <td>
                  {assignment.courseId}-{assignment.sectionId}
                </td>
                <td>{assignment.title}</td>
                <td>{assignment.dueDate}</td>
                <td>{assignment.score ?? ''}</td>
              </tr>
          ))}
          </tbody>
        </table>
      </>
  );
}

export default AssignmentsStudentView;