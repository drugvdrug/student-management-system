const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Файл для хранения данных
const DATA_FILE = path.join(__dirname, 'students.json');

// Простая функция для генерации ID
const generateId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// Вспомогательные функции для работы с файлом
const readData = () => {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = fs.readFileSync(DATA_FILE, 'utf8');
            return JSON.parse(data);
        }
        return [];
    } catch (error) {
        console.error('❌ Ошибка чтения файла данных:', error);
        return [];
    }
};

const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('❌ Ошибка записи файла данных:', error);
        return false;
    }
};

// Инициализация начальных данных
const initializeData = () => {
    const currentData = readData();
    if (currentData.length === 0) {
        const initialData = [
            {
                id: generateId(),
                firstName: "Иван",
                lastName: "Иванов",
                middleName: "Иванович",
                birthDate: new Date(2000, 5, 15).toISOString(),
                startYear: 2019,
                faculty: "Информатика"
            },
            {
                id: generateId(),
                firstName: "Петр",
                lastName: "Петров",
                middleName: "Петрович",
                birthDate: new Date(2001, 2, 10).toISOString(),
                startYear: 2020,
                faculty: "Математика"
            },
            {
                id: generateId(),
                firstName: "Сергей",
                lastName: "Сергеев",
                middleName: "Сергеевич",
                birthDate: new Date(1999, 11, 25).toISOString(),
                startYear: 2018,
                faculty: "Физика"
            },
            {
                id: generateId(),
                firstName: "Анна",
                lastName: "Александрова",
                middleName: "Александровна",
                birthDate: new Date(2002, 7, 5).toISOString(),
                startYear: 2021,
                faculty: "Химия"
            },
            {
                id: generateId(),
                firstName: "Мария",
                lastName: "Мариева",
                middleName: "Васильевна",
                birthDate: new Date(2000, 0, 30).toISOString(),
                startYear: 2019,
                faculty: "Биология"
            }
        ];
        writeData(initialData);
        console.log('✅ Начальные данные созданы');
    }
};

// Routes

// GET /api/students - получить всех студентов
app.get('/api/students', (req, res) => {
    try {
        const students = readData();
        console.log(`📊 Запрошен список студентов: ${students.length} записей`);
        res.json(students);
    } catch (error) {
        console.error('❌ Ошибка при получении студентов:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// POST /api/students - создать нового студента
app.post('/api/students', (req, res) => {
    try {
        const { firstName, lastName, middleName, birthDate, startYear, faculty } = req.body;
        
        console.log('📝 Попытка добавления студента:', { firstName, lastName, faculty });
        
        // Валидация
        if (!firstName || !lastName || !middleName || !birthDate || !startYear || !faculty) {
            return res.status(400).json({ error: 'Все поля обязательны для заполнения' });
        }

        const students = readData();
        
        const newStudent = {
            id: generateId(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            middleName: middleName.trim(),
            birthDate: birthDate,
            startYear: parseInt(startYear),
            faculty: faculty.trim()
        };

        students.push(newStudent);
        
        if (writeData(students)) {
            console.log('✅ Студент добавлен:', newStudent);
            res.status(201).json(newStudent);
        } else {
            console.error('❌ Ошибка сохранения студента');
            res.status(500).json({ error: 'Не удалось сохранить студента' });
        }
    } catch (error) {
        console.error('❌ Ошибка при добавлении студента:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// DELETE /api/students/:id - удалить студента
app.delete('/api/students/:id', (req, res) => {
    try {
        const { id } = req.params;
        console.log('🗑️ Попытка удаления студента с ID:', id);
        
        const students = readData();
        
        const studentIndex = students.findIndex(student => student.id === id);
        
        if (studentIndex === -1) {
            console.log('❌ Студент не найден:', id);
            return res.status(404).json({ error: 'Студент не найден' });
        }

        const deletedStudent = students[studentIndex];
        students.splice(studentIndex, 1);
        
        if (writeData(students)) {
            console.log('✅ Студент удален:', deletedStudent);
            res.json({ message: 'Студент успешно удален', deletedStudent });
        } else {
            console.error('❌ Ошибка удаления студента');
            res.status(500).json({ error: 'Не удалось удалить студента' });
        }
    } catch (error) {
        console.error('❌ Ошибка при удалении студента:', error);
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
});

// GET /api/health - проверка здоровья сервера
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        message: 'Сервер студенческой системы работает нормально'
    });
});

// Стартовая страница
app.get('/', (req, res) => {
    res.json({
        message: 'Добро пожаловать в Student Management API!',
        endpoints: {
            'GET /api/students': 'Получить всех студентов',
            'POST /api/students': 'Добавить нового студента',
            'DELETE /api/students/:id': 'Удалить студента',
            'GET /api/health': 'Проверить статус сервера'
        },
        frontend: 'Откройте frontend/index.html в браузере'
    });
});

// Запуск сервера
app.listen(PORT, () => {
    console.log('🚀 ========================================');
    console.log('🚀 Student Management Server запущен!');
    console.log('🚀 ========================================');
    console.log(`📡 Сервер доступен по адресу: http://localhost:${PORT}`);
    console.log('🔧 Доступные endpoints:');
    console.log('   GET    /api/students');
    console.log('   POST   /api/students');
    console.log('   DELETE /api/students/:id');
    console.log('   GET    /api/health');
    console.log('   GET    /');
    console.log('🚀 ========================================');
    
    initializeData();
    
    console.log('💾 Данные инициализированы');
    console.log('✅ Система готова к работе!');
    console.log('🚀 ========================================');
});

// Обработка ошибок
process.on('uncaughtException', (error) => {
    console.error('❌ Необработанная ошибка:', error);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Необработанный промис:', reason);
});
