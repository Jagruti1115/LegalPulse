import { useEffect, useState } from 'react';
import { getLawyers, addLawyer } from '../services/api';

const LawyersList = () => {
  const [lawyers, setLawyers] = useState([]);
  const [newLawyer, setNewLawyer] = useState({
    name: '',
    specialization: '',
    experience: '',
    location: '',
    contact: '',
    fees: '',
  });

  useEffect(() => {
    fetchLawyers();
  }, []);

  const fetchLawyers = async () => {
    try {
      const data = await getLawyers();
      setLawyers(data);
    } catch (error) {
      console.error('Failed to load lawyers:', error);
    }
  };

  const handleAddLawyer = async () => {
    try {
      await addLawyer(newLawyer);
      fetchLawyers(); // Refresh list after adding
    } catch (error) {
      console.error('Failed to add lawyer:', error);
    }
  };

  return (
    <div>
      <h1>Lawyers List</h1>
      <ul>
        {lawyers.map((lawyer) => (
          <li key={lawyer._id}>
            {lawyer.name} - {lawyer.specialization} ({lawyer.location})
          </li>
        ))}
      </ul>

      <h2>Add Lawyer</h2>
      <input type="text" placeholder="Name" onChange={(e) => setNewLawyer({ ...newLawyer, name: e.target.value })} />
      <input type="text" placeholder="Specialization" onChange={(e) => setNewLawyer({ ...newLawyer, specialization: e.target.value })} />
      <input type="number" placeholder="Experience" onChange={(e) => setNewLawyer({ ...newLawyer, experience: e.target.value })} />
      <input type="text" placeholder="Location" onChange={(e) => setNewLawyer({ ...newLawyer, location: e.target.value })} />
      <input type="text" placeholder="Contact" onChange={(e) => setNewLawyer({ ...newLawyer, contact: e.target.value })} />
      <input type="number" placeholder="Fees" onChange={(e) => setNewLawyer({ ...newLawyer, fees: e.target.value })} />
      <button onClick={handleAddLawyer}>Add Lawyer</button>
    </div>
  );
};

export default LawyersList;
