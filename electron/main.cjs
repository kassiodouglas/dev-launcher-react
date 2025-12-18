const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { spawn, exec } = require('child_process');
const fs = require('fs');

// --- Database Setup ---
const dbPath = path.join(app.getPath('userData'), 'devlauncher.sqlite');
const db = new sqlite3.Database(dbPath);

function initDb() {
  db.serialize(() => {
    // Key-Value style tables for simple migration from LocalStorage structure
    db.run("CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY, data TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS environments (id TEXT PRIMARY KEY, data TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS settings (id TEXT PRIMARY KEY, data TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS boilerplates (id TEXT PRIMARY KEY, data TEXT)");
    db.run("CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, data TEXT)");
  });
}

// Helper to wrap sqlite in promises
const dbRun = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function (err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const dbGet = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) reject(err);
    else resolve(row);
  });
});

const dbAll = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) reject(err);
    else resolve(rows);
  });
});

// --- Process Management ---
const runningProcesses = new Map(); // projectId -> ChildProcess

function killProcess(projectId) {
  const child = runningProcesses.get(projectId);
  if (child) {
    // On Windows, tree kill might be needed for complex commands, but for now:
    try {
        process.kill(child.pid); // Generic kill
    } catch (e) {
        console.error("Error killing process:", e);
    }
    runningProcesses.delete(projectId);
  }
}

function createWindow () {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Remove Menu
  Menu.setApplicationMenu(null);

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/dist/index.html'));
  }

  return mainWindow;
}

app.whenReady().then(() => {
  initDb();
  const mainWindow = createWindow();

  // --- IPC Handlers: Database ---
  
  // Projects
  ipcMain.handle('db:get-projects', async (event, envId) => {
    const rows = await dbAll("SELECT data FROM projects");
    let projects = rows.map(r => JSON.parse(r.data));
    if (envId) {
      projects = projects.filter(p => p.environmentIds && p.environmentIds.includes(envId));
    }
    return projects;
  });

  ipcMain.handle('db:add-project', async (event, project) => {
    await dbRun("INSERT OR REPLACE INTO projects (id, data) VALUES (?, ?)", [project.id, JSON.stringify(project)]);
  });

  ipcMain.handle('db:update-project', async (event, project) => {
    await dbRun("INSERT OR REPLACE INTO projects (id, data) VALUES (?, ?)", [project.id, JSON.stringify(project)]);
  });

  ipcMain.handle('db:delete-project', async (event, id) => {
    await dbRun("DELETE FROM projects WHERE id = ?", [id]);
  });

  // Environments
  ipcMain.handle('db:get-environments', async () => {
    const rows = await dbAll("SELECT data FROM environments");
    return rows.map(r => JSON.parse(r.data));
  });

  ipcMain.handle('db:add-environment', async (event, env) => {
    await dbRun("INSERT OR REPLACE INTO environments (id, data) VALUES (?, ?)", [env.id, JSON.stringify(env)]);
  });

  ipcMain.handle('db:delete-environment', async (event, id) => {
    await dbRun("DELETE FROM environments WHERE id = ?", [id]);
  });

  // Settings
  ipcMain.handle('db:get-settings', async () => {
    const row = await dbGet("SELECT data FROM settings WHERE id = 'user'");
    return row ? JSON.parse(row.data) : null;
  });

  ipcMain.handle('db:save-settings', async (event, settings) => {
    await dbRun("INSERT OR REPLACE INTO settings (id, data) VALUES ('user', ?)", [JSON.stringify(settings)]);
  });

  // Boilerplates
  ipcMain.handle('db:get-boilerplates', async () => {
    const rows = await dbAll("SELECT data FROM boilerplates");
    return rows.map(r => JSON.parse(r.data));
  });

  ipcMain.handle('db:add-boilerplate', async (event, bp) => {
    await dbRun("INSERT OR REPLACE INTO boilerplates (id, data) VALUES (?, ?)", [bp.id, JSON.stringify(bp)]);
  });

  ipcMain.handle('db:update-boilerplate', async (event, bp) => {
     await dbRun("INSERT OR REPLACE INTO boilerplates (id, data) VALUES (?, ?)", [bp.id, JSON.stringify(bp)]);
  });

  ipcMain.handle('db:delete-boilerplate', async (event, id) => {
    await dbRun("DELETE FROM boilerplates WHERE id = ?", [id]);
  });

  // Notes
  ipcMain.handle('db:get-notes', async () => {
    const rows = await dbAll("SELECT data FROM notes");
    return rows.map(r => JSON.parse(r.data));
  });

  ipcMain.handle('db:add-note', async (event, note) => {
    await dbRun("INSERT OR REPLACE INTO notes (id, data) VALUES (?, ?)", [note.id, JSON.stringify(note)]);
  });

  ipcMain.handle('db:update-note', async (event, note) => {
     await dbRun("INSERT OR REPLACE INTO notes (id, data) VALUES (?, ?)", [note.id, JSON.stringify(note)]);
  });

  ipcMain.handle('db:delete-note', async (event, id) => {
    await dbRun("DELETE FROM notes WHERE id = ?", [id]);
  });


  // --- IPC Handlers: System ---
  
  ipcMain.handle('dialog:select-directory', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openDirectory']
    });
    if (canceled) {
      return null;
    } else {
      return filePaths[0];
    }
  });

  ipcMain.handle('system:open-vscode', async (event, projectPath) => {
      exec('code .', { cwd: projectPath }, (error) => {
          if (error) {
              console.error(`Error opening VS Code: ${error}`);
          }
      });
  });

  ipcMain.handle('system:open-external', async (event, url) => {
      shell.openExternal(url);
  });

  // --- IPC Handlers: Commands ---

  ipcMain.handle('project:start', (event, id, command, cwd) => {
    if (runningProcesses.has(id)) {
        return; // Already running
    }

    const [cmd, ...args] = command.split(' ');
    // Use shell: true to handle commands like 'npm' which are bat/cmd files on Windows
    const child = spawn(cmd, args, { cwd, shell: true });
    
    runningProcesses.set(id, child);
    
    // Send output to renderer
    child.stdout.on('data', (data) => {
        mainWindow.webContents.send('project:log', id, data.toString());
    });

    child.stderr.on('data', (data) => {
        mainWindow.webContents.send('project:log', id, data.toString());
    });

    child.on('close', (code) => {
        runningProcesses.delete(id);
        mainWindow.webContents.send('project:log', id, `Process exited with code ${code}`);
        mainWindow.webContents.send('project:status', id, 'stopped');
    });

    child.on('error', (err) => {
        mainWindow.webContents.send('project:log', id, `Failed to start process: ${err.message}`);
        mainWindow.webContents.send('project:status', id, 'stopped');
    });

    // Inform renderer process started
    mainWindow.webContents.send('project:status', id, 'running');
  });

  ipcMain.handle('project:stop', (event, id) => {
      killProcess(id);
      mainWindow.webContents.send('project:status', id, 'stopped');
  });

  ipcMain.handle('project:execute-command', (event, id, command, cwd) => {
      // For one-off commands
      const child = exec(command, { cwd }, (error, stdout, stderr) => {
          if (error) {
            mainWindow.webContents.send('project:log', id, `Error: ${error.message}`);
            return;
          }
          if (stderr) {
            mainWindow.webContents.send('project:log', id, stderr);
          }
          if (stdout) {
            mainWindow.webContents.send('project:log', id, stdout);
          }
      });
  });


  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  db.close();
  if (process.platform !== 'darwin') app.quit();
});
