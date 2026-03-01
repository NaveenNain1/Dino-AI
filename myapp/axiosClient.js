import axios from 'axios';
import { BASE_URL } from './config';


const axiosClient = axios.create({
   baseURL: BASE_URL,
  withCredentials: false,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});
 
export default axiosClient;
