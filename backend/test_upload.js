import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

async function uploadFile() {
    try {
        const form = new FormData();
        form.append('file', fs.createReadStream('test_resume.txt'));

        console.log('Transmitting upload...');
        const response = await axios.post('http://localhost:3001/api/upload-resume', form, {
            headers: {
                ...form.getHeaders()
            }
        });

        console.log('Upload successful!');
        console.log('Response:', response.data);
    } catch (error) {
        console.error('Upload failed!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

uploadFile();
