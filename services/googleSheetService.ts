
import { SCRIPT_URL } from '../constants';

interface PostDataPayload {
    action: string;
    sheet?: string;
    data?: any;
    [key: string]: any;
}

const FETCH_TIMEOUT = 15000; // 15 detik timeout

/**
 * Helper untuk menjalankan fetch dengan timeout
 */
async function fetchWithTimeout(url: string, options: any = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

/**
 * Mengambil data dengan proteksi timeout dan error handling
 */
export const getData = async (sheetName: string, retries = 2) => {
  const url = `${SCRIPT_URL}?sheet=${sheetName}&action=getData`;
  
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetchWithTimeout(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      if (i === retries - 1) {
        console.error(`Final attempt failed for ${sheetName}:`, error);
        throw error;
      }
      // Tunggu sebentar sebelum mencoba lagi
      await new Promise(res => setTimeout(res, 1000));
    }
  }
};

/**
 * Mengirim data dengan proteksi timeout
 */
export const postData = async (payload: PostDataPayload) => {
  try {
    const response = await fetchWithTimeout(SCRIPT_URL, {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error posting data:', error);
    return { success: false, message: 'Koneksi terputus atau server sibuk. Silakan coba lagi.' };
  }
};
