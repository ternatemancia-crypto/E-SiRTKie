
// =================================================================
// PENTING: Ganti dengan ID Spreadsheet Anda
// ID ini diambil dari URL Google Sheet Anda.
// Contoh URL: https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit
// =================================================================
const SPREADSHEET_ID = '1AbCDeFgHiJkLmNoPqRsTuVwXyZ_1234567890';
// =================================================================


const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

// =================================================================
// UTILITY FUNCTIONS
// =================================================================

/**
 * Mengubah data dari sheet menjadi format JSON (array of objects).
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet Objek sheet yang akan diubah.
 * @returns {Array<Object>} Array of objects.
 */
function sheetToJSON(sheet) {
  if (!sheet) return [];
  try {
    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return [];
    const headers = data.shift().map(String); // Ensure headers are strings
    return data.map(row => {
      let obj = {};
      headers.forEach((header, i) => {
        // Handle JavaScript Date objects specifically
        if (row[i] instanceof Date) {
          // Format to YYYY-MM-DD for consistency with web date inputs
          obj[header] = row[i].toISOString().split('T')[0];
        } else {
          obj[header] = row[i];
        }
      });
      return obj;
    });
  } catch(e) {
    Logger.log('Error in sheetToJSON for sheet: ' + (sheet ? sheet.getName() : 'null') + '. Error: ' + e.message);
    return [];
  }
}

/**
 * Membuat response JSON untuk output Apps Script.
 * @param {Object} data Objek yang akan diubah menjadi JSON.
 * @returns {GoogleAppsScript.Content.TextOutput} Output JSON.
 */
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Utility to find a row index by its ID.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} sheet The sheet to search in.
 * @param {string} id The ID to find.
 * @returns {{index: number, headers: string[]}} The row index (1-based) and headers, or null if not found.
 */
function findRowById(sheet, id) {
  if (!sheet) return null;
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idColIndex = headers.indexOf('id');
  if (idColIndex === -1) return null; // No 'id' column

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idColIndex]) == String(id)) {
      return { index: i + 1, headers: headers }; // Return 1-based index and headers
    }
  }
  return null;
}


// =================================================================
// GET REQUEST HANDLER (READ DATA)
// =================================================================

function doGet(e) {
  const params = e.parameter;
  const sheetName = params.sheet;
  const action = params.action;

  if (action === 'getData' && sheetName) {
    const sheet = ss.getSheetByName(sheetName);
    if (sheet) {
      const data = sheetToJSON(sheet);
      return jsonResponse(data);
    } else {
      return jsonResponse({ success: false, message: 'Sheet with name ' + sheetName + ' not found.' });
    }
  }
  return jsonResponse({ success: false, message: 'Invalid GET parameters' });
}


// =================================================================
// POST REQUEST HANDLER (CREATE, UPDATE, DELETE, LOGIN, ETC.)
// =================================================================

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action;

    switch (action) {
      case 'login': return handleLogin(payload);
      case 'register': return handleRegister(payload);
      case 'changePassword': return handleChangePassword(payload);
      case 'addUser': return handleAddUser(payload);
      case 'updateUser': return handleUpdateUser(payload);
      case 'deleteUser': return handleDeleteUser(payload);
      case 'addData': return handleAddData(payload);
      case 'updateData': return handleUpdateData(payload);
      case 'deleteData': return handleDeleteData(payload);
      default: return jsonResponse({ success: false, message: 'Action not recognized' });
    }
  } catch (error) {
    Logger.log("doPost Error: " + error.toString() + " | Stack: " + error.stack);
    return jsonResponse({ success: false, message: 'Error processing request: ' + error.message });
  }
}

// =================================================================
// ACTION HANDLERS
// =================================================================

// --- AUTHENTICATION HANDLERS ---

function handleLogin(payload) {
  const { identifier, password } = payload;
  const akunSheet = ss.getSheetByName('Akun');
  const users = sheetToJSON(akunSheet);
  const user = users.find(u => (u.email === identifier || u.nik === identifier));

  if (user && user.password === password) {
    const { password: _, ...userToReturn } = user;
    return jsonResponse({ success: true, user: userToReturn });
  } else {
    return jsonResponse({ success: false, message: 'Email/NIK atau password salah.' });
  }
}

function handleRegister(payload) {
    const { nik, tanggalLahir, password } = payload;
    const wargaSheet = ss.getSheetByName('DataWarga');
    if (!wargaSheet) return jsonResponse({ success: false, message: 'Sheet "DataWarga" tidak ditemukan.'});
    const dataWarga = sheetToJSON(wargaSheet);
    const warga = dataWarga.find(w => String(w.nik) === String(nik));

    if (!warga) return jsonResponse({ success: false, message: 'NIK tidak terdaftar sebagai warga. Hubungi pengurus RT.' });

    const tglLahirSheet = new Date(warga.tanggalLahir).toISOString().split('T')[0];
    if (tglLahirSheet !== tanggalLahir) return jsonResponse({ success: false, message: 'Tanggal lahir tidak sesuai dengan data yang terdaftar.' });

    const akunSheet = ss.getSheetByName('Akun');
    if (!akunSheet) return jsonResponse({ success: false, message: 'Sheet "Akun" tidak ditemukan.'});
    const users = sheetToJSON(akunSheet);
    if (users.some(u => String(u.nik) === String(nik))) return jsonResponse({ success: false, message: 'Akun untuk NIK ini sudah diaktivasi.' });

    const id = `AKUN${Date.now()}`;
    const newAccount = [id, '', warga.nik, warga.namaLengkap, 'WARGA', password, ''];
    akunSheet.appendRow(newAccount);
    return jsonResponse({ success: true, message: 'Aktivasi berhasil! Silakan masuk dengan NIK dan password baru Anda.' });
}

function handleChangePassword(payload) {
  const { userId, oldPassword, newPassword } = payload;
  const akunSheet = ss.getSheetByName('Akun');
  const rowInfo = findRowById(akunSheet, userId);
  if (!rowInfo) return jsonResponse({ success: false, message: 'User tidak ditemukan.' });
  
  const passCol = rowInfo.headers.indexOf('password') + 1;
  const currentPass = akunSheet.getRange(rowInfo.index, passCol).getValue();

  if (String(currentPass) === String(oldPassword)) {
    akunSheet.getRange(rowInfo.index, passCol).setValue(newPassword);
    return jsonResponse({ success: true, message: 'Password berhasil diubah.' });
  } else {
    return jsonResponse({ success: false, message: 'Password lama salah.' });
  }
}

function handleAddUser(payload) {
    const { data } = payload;
    const akunSheet = ss.getSheetByName('Akun');
    const users = sheetToJSON(akunSheet);
    if (data.role === 'RT' && users.some(u => u.email === data.email)) return jsonResponse({ success: false, message: 'Email sudah digunakan.' });
    if (data.role !== 'RT' && users.some(u => u.nik === data.nik)) return jsonResponse({ success: false, message: 'NIK sudah digunakan.' });
    
    const id = `AKUN${Date.now()}`;
    const newRow = [id, data.email || '', data.nik || '', data.name, data.role, data.password, data.avatarUrl || ''];
    akunSheet.appendRow(newRow);
    return jsonResponse({ success: true, message: 'User berhasil ditambahkan.' });
}

function handleUpdateUser(payload) {
    const { userId, data: updatedData } = payload;
    const akunSheet = ss.getSheetByName('Akun');
    const rowInfo = findRowById(akunSheet, userId);
    if (!rowInfo) return jsonResponse({ success: false, message: 'User tidak ditemukan.' });
    
    rowInfo.headers.forEach((header, colIndex) => {
        if (updatedData.hasOwnProperty(header)) {
            akunSheet.getRange(rowInfo.index, colIndex + 1).setValue(updatedData[header]);
        }
    });
    return jsonResponse({ success: true, message: 'User berhasil diupdate.' });
}

function handleDeleteUser(payload) {
    const { userId } = payload;
    const akunSheet = ss.getSheetByName('Akun');
    const rowInfo = findRowById(akunSheet, userId);
    if (!rowInfo) return jsonResponse({ success: false, message: 'User tidak ditemukan.' });
    akunSheet.deleteRow(rowInfo.index);
    return jsonResponse({ success: true, message: 'User berhasil dihapus.' });
}

// --- GENERIC CUD HANDLERS ---

function handleAddData(payload) {
  const { sheet: sheetName, data } = payload;
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return jsonResponse({ success: false, message: 'Sheet not found.' });
  
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  data.id = `${sheetName.substring(0, 3).toUpperCase()}${Date.now()}`;
  const newRow = headers.map(header => data[header] !== undefined ? data[header] : '');
  
  sheet.appendRow(newRow);
  return jsonResponse({ success: true, message: 'Data berhasil ditambahkan.', data: data });
}

function handleUpdateData(payload) {
  const { sheet: sheetName, rowId, data } = payload;
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return jsonResponse({ success: false, message: 'Sheet not found.' });

  const rowInfo = findRowById(sheet, rowId);
  if (!rowInfo) return jsonResponse({ success: false, message: 'Row ID not found.' });
  
  rowInfo.headers.forEach((header, colIndex) => {
    if (data.hasOwnProperty(header)) {
      sheet.getRange(rowInfo.index, colIndex + 1).setValue(data[header]);
    }
  });

  return jsonResponse({ success: true, message: 'Data berhasil diupdate.', data: { ...data, id: rowId } });
}

function handleDeleteData(payload) {
  const { sheet: sheetName, rowId } = payload;
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return jsonResponse({ success: false, message: 'Sheet not found.' });
  
  const rowInfo = findRowById(sheet, rowId);
  if (!rowInfo) return jsonResponse({ success: false, message: 'Row ID not found.' });
  
  sheet.deleteRow(rowInfo.index);
  return jsonResponse({ success: true, message: 'Data berhasil dihapus.', deletedId: rowId });
}

/*
=================================================================
CARA DEPLOY APLIKASI WEB (PENTING!)
=================================================================

Setelah Anda memasukkan SPREADSHEET_ID Anda di bagian paling atas file ini,
lakukan langkah-langkah berikut di editor Apps Script:

1.  Klik "Deploy" (tombol biru di kanan atas).
2.  Pilih "New deployment".
3.  Di sebelah ikon roda gigi ("Select type"), klik dan pilih "Web app".
4.  Pada bagian "Configuration":
    -   Description: Beri nama deskripsi, contoh: "SiRTKie Backend v1".
    -   Execute as: Pilih "Me (alamat email anda)".
    -   Who has access: Pilih "Anyone". **PENTING: Pilih "Anyone", bukan "Anyone with Google account".**
5.  Klik "Deploy".
6.  Google akan meminta otorisasi. Klik "Authorize access".
7.  Pilih akun Google Anda.
8.  Anda mungkin melihat layar "Google hasn’t verified this app". Ini normal. Klik "Advanced", lalu klik "Go to [Nama Proyek Anda] (unsafe)".
9.  Klik "Allow" pada layar izin berikutnya.
10. Setelah selesai, Anda akan mendapatkan "Web app URL". **SALIN URL INI.**
11. Buka kembali aplikasi ini dan tempel URL tersebut ke dalam file `constants.ts` pada variabel `SCRIPT_URL`.

Aplikasi Anda sekarang siap digunakan!

Jika Anda melakukan perubahan pada file `Code.gs` ini di masa depan, Anda harus men-deploy ulang:
1. Klik "Deploy" -> "Manage deployments".
2. Pilih deployment Anda, lalu klik ikon pensil (Edit).
3. Di dropdown "Version", pilih "New version".
4. Klik "Deploy".
*/
