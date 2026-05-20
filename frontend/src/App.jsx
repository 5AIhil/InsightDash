import { useContext } from 'react';
import { AuthContext } from './AuthContext';
import Login from './Login';
import Dashboard from './Dashboard';

function App() {
  const { token } = useContext(AuthContext);

  return (
    <>
      {token ? <Dashboard /> : <Login />}
    </>
  );
}

export default App;
