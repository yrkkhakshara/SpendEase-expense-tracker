// controllers/expenseController.js
const Expense = require('../models/Expense');
const xlsx = require('xlsx');
const Tesseract = require('tesseract.js');
const multer = require('multer');
const path = require('path');

// Configure multer
const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
        allowedTypes.includes(file.mimetype) ? cb(null, true) : cb(new Error('Invalid file type'));
    }
});

// Helper to parse OCR text using improved extraction method
const parseOcrText = (text) => {
    console.log('🔍 Starting text parsing with improved method...');
    
    // Convert to lowercase for processing (like your Python method)
    const lowerText = text.toLowerCase();
    
    const parsedData = {
        merchant: null,
        total: null,
        items: [],
        extractedDate: null,
        category: null,
        icon: null
    };

    // EXTRACT DATE - exactly following your Python method
    const extractDate = (text) => {
        console.log('📅 Extracting date...');
        
        // Extract date using regex from OCR text (exactly like your Python method)
        const matches = text.match(/\d{1,2}[\/\.\-]\d{1,2}[\/\.\-]\d{2,4}/g);
        
        // Join matched dates into a string (like your Python st = " ".join(match))
        let st = "";
        if (matches && matches.length > 0) {
            st = matches.join(" ");  // Join all matches with space
            console.log('📅 Found date matches joined:', st);
        }

        let std = 'unknown';
        
        // Standardize the date to dd/mm/yyyy (following your Python logic exactly)
        if (st) {
            // Split using any delimiter (like your Python re.split(r'[/.-]', st))
            const lst = st.split(/[\/\.\-]/);
            console.log('📅 Date parts after split:', lst);
            
            if (lst.length === 3 && lst[2].length === 2) {  // e.g., ['01', '03', '17']
                lst[2] = '20' + lst[2];  // Convert to '2017'
                console.log('📅 Converted 2-digit year:', lst);
            }
            
            std = lst.join('/');  // Join with '/' like your Python code
            console.log('📅 Standardized date:', std);
        } else {
            console.log('📅 No date matches found, returning unknown');
        }
        
        // Convert to JavaScript Date object if we have a valid standardized date
        if (std !== 'unknown') {
            const dateParts = std.split('/');
            if (dateParts.length === 3) {
                const [day, month, year] = dateParts;
                const jsDate = new Date(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`);
                
                if (!isNaN(jsDate.getTime())) {
                    console.log('📅 Final JavaScript Date:', jsDate);
                    return jsDate;
                }
            }
        }
        
        console.log('📅 No valid date found, returning null');
        return null;
    };

    // EXTRACT TITLE/MERCHANT - following your Python method more closely
    const extractTitle = (text) => {
        console.log('🏪 Extracting merchant/title...');
        
        // Simulate sentence tokenization (your Python uses sent_tokens)
        // Split by common sentence endings and take first "sentence"
        const sentences = text.split(/[.!?;\n]+/).filter(s => s.trim() !== '');
        
        let head = 'unknown';
        
        if (sentences && sentences.length > 0) {
            const firstSent = sentences[0];
            const lines = firstSent.split('\n').filter(line => line.trim() !== '');
            
            if (lines && lines.length > 0) {
                head = lines[0].trim();
                console.log('🏪 Found merchant from first line of first sentence:', head);
            } else {
                console.log('🏪 No lines found in first sentence');
            }
        } else {
            console.log('🏪 No sentences found');
        }
        
        // Clean up and return (only if it's meaningful)
        if (head !== 'unknown' && head.length > 2) {
            return head;
        }
        
        console.log('🏪 Returning unknown merchant');
        return null;
    };

    // EXTRACT AMOUNT - exactly following your Python method
    const extractTotalAmount = (text) => {
        console.log('💰 Extracting total amount...');
        const lowerText = text.toLowerCase();  // text = text.lower()
        const totalCandidates = [];
        
        // Find lines containing 'total' but exclude subtotal, tax, etc. (exactly like your Python)
        const lines = lowerText.split('\n');
        for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.includes('total') && 
                !['subtotal', 'tax', 'item', 'tender', 'change'].some(exclude => trimmedLine.includes(exclude))) {
                totalCandidates.push(trimmedLine);
                console.log('💰 Found total candidate:', trimmedLine);
            }
        }
        
        const amounts = [];
        for (const line of totalCandidates) {
            // Use your exact Python regex: r'\$?\s*([0-9]+[\.,]?[0-9]{0,2})'
            const matches = line.match(/\$?\s*([0-9]+[\.,]?[0-9]{0,2})/g);
            if (matches) {
                for (const match of matches) {
                    try {
                        // Extract just the number part (like your Python match group)
                        const numberMatch = match.match(/([0-9]+[\.,]?[0-9]{0,2})/);
                        if (numberMatch) {
                            const cleanAmount = numberMatch[1].replace(',', '');  // match.replace(',', '')
                            const amount = parseFloat(cleanAmount);
                            if (!isNaN(amount) && amount > 0) {
                                amounts.push(amount);
                                console.log('💰 Found amount:', amount);
                            }
                        }
                    } catch (error) {
                        continue;  // like your Python except: continue
                    }
                }
            }
        }
        
        // Return max(amounts) if amounts else None (exactly like your Python)
        const result = amounts.length > 0 ? Math.max(...amounts) : null;
        console.log('💰 Final extracted amount (max):', result);
        return result;
    };

    // Apply your extraction methods
    parsedData.extractedDate = extractDate(lowerText);
    parsedData.merchant = extractTitle(text); // Use original case for merchant name
    parsedData.total = extractTotalAmount(lowerText);

    // AUTOMATIC CATEGORIZATION - Following your Python approach
    const categorizeExpense = (text) => {
        console.log('🏷️ Starting expense categorization...');
        
        // Create tokenizer to extract alphanumeric words (like your Python RegexpTokenizer)
        const words = text.toLowerCase().match(/\w+/g) || [];
        console.log('🏷️ Tokenized words:', words.length, 'words found');
        
        // Define stop words (basic English stop words)
        const stopWords = new Set([
            'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
            'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
            'to', 'was', 'will', 'with', 'you', 'your', 'this', 'these', 'those',
            'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves'
        ]);
        
        // Filter out stop words (like your Python filtered_list)
        const filteredWords = words.filter(word => !stopWords.has(word));
        console.log('🏷️ Filtered words:', filteredWords.length, 'words after removing stop words');
        
        // Define category keywords based on your Python categories
        const categories = {
            entertainment: [
                'entertainment', 'amusement', 'fun', 'recreation', 'diversion',
                'happy', 'restaurant', 'food', 'kitchen', 'hotel', 'room', 'park',
                'movie', 'cinema', 'popcorn', 'combo', 'meal', 'theater', 'show',
                'concert', 'music', 'game', 'sports', 'bar', 'pub', 'club', 'cafe'
            ],
            
            bills: [
                'internet', 'telephone', 'electricity', 'meter', 'wifi', 'broadband',
                'consumer', 'reading', 'gas', 'water', 'postpaid', 'prepaid',
                'utility', 'bill', 'service', 'connection', 'monthly', 'electric',
                'phone', 'mobile', 'cable', 'subscription'
            ],
            
            groceries: [
                'grocery', 'groceries', 'food', 'market', 'supermarket',
                'bigbasket', 'milk', 'atta', 'sugar', 'sunflower', 'oil', 'bread',
                'vegetable', 'fruit', 'salt', 'paneer', 'rice', 'wheat', 'dal',
                'spices', 'store', 'mart', 'fresh', 'organic', 'produce'
            ],
            
            medical: [
                'medical', 'hospital', 'doctor', 'pharmacy', 'medicine', 'health',
                'clinic', 'treatment', 'prescription', 'drug', 'tablet', 'capsule',
                'injection', 'surgery', 'dental', 'dentist', 'checkup', 'appointment'
            ],
            
            travel: [
                'travel', 'transport', 'transportation', 'car', 'cab', 'ola', 'uber',
                'autorickshaw', 'railway', 'air', 'emirates', 'aerofloat', 'taxi',
                'booking', 'road', 'highway', 'bus', 'train', 'flight', 'airport',
                'station', 'ticket', 'journey', 'trip', 'vacation', 'hotel', 'resort'
            ],
            
            shopping: [
                'shopping', 'shop', 'store', 'mall', 'dress', 'clothing', 'clothes',
                'iphone', 'laptop', 'saree', 'max', 'pantaloons', 'westside',
                'makeup', 'lipstick', 'cosmetics', 'mac', 'facewash', 'heels',
                'crocs', 'footwear', 'purse', 'jeans', 'shirt', 'electronics',
                'fashion', 'retail', 'purchase'
            ],
            
            rent: [
                'rent', 'rental', 'lease', 'apartment', 'house', 'home', 'property',
                'landlord', 'tenant', 'monthly', 'deposit', 'maintenance'
            ],
            
            education: [
                'education', 'school', 'college', 'university', 'course', 'tuition',
                'fees', 'books', 'study', 'learning', 'training', 'workshop',
                'seminar', 'class', 'lesson', 'academic'
            ]
        };
        
        // Map our categories to the frontend category names
        const categoryMapping = {
            entertainment: { category: 'entertainment', icon: '🎬' },
            bills: { category: 'bills', icon: '🧾' },
            groceries: { category: 'groceries', icon: '🛒' },
            medical: { category: 'medical', icon: '💊' },
            travel: { category: 'travel', icon: '🏝️' },
            shopping: { category: 'shopping', icon: '🛍️' },
            rent: { category: 'rent', icon: '🏠' },
            education: { category: 'education', icon: '📚' }
        };
        
        // Check each category for matches (following your Python logic)
        for (const [categoryKey, keywords] of Object.entries(categories)) {
            for (const word of filteredWords) {
                if (keywords.includes(word)) {
                    console.log(`🏷️ Found category match: "${word}" → ${categoryKey}`);
                    return categoryMapping[categoryKey];
                }
            }
        }
        
        // Default to 'other' if no category matches
        console.log('🏷️ No category match found, defaulting to "other"');
        return { category: 'other', icon: '💼' };
    };
    
    // Apply categorization
    const categoryResult = categorizeExpense(text);
    parsedData.category = categoryResult.category;
    parsedData.icon = categoryResult.icon;
    
    console.log('🏷️ Auto-categorized as:', parsedData.category, parsedData.icon);

    // Keep the original items extraction as fallback
    const lines = text.split('\n').filter(line => line.trim() !== '');
    for (const line of lines) {
        const itemMatch = line.match(/^(.+?)\s+\$?(\d+\.?\d*)$/);
        if (itemMatch && itemMatch[1].length > 2) {
            parsedData.items.push({
                name: itemMatch[1].trim(),
                price: parseFloat(itemMatch[2])
            });
        }
    }

    console.log('✅ Parsing completed:', parsedData);
    return parsedData;
};


exports.uploadMiddleware = upload.single('receiptImage');

exports.processOcrImage = async (req, res) => {
    try {
        console.log('🔄 OCR processing started');
        console.log('📁 File received:', req.file ? 'Yes' : 'No');
        
        if (!req.file) {
            console.log('❌ No file uploaded');
            return res.status(400).json({ message: "No image file uploaded" });
        }

        console.log('📄 File details:', {
            originalName: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size
        });

        const imageBuffer = req.file.buffer;
        console.log('🔍 Starting Tesseract OCR...');
        
        const { data: { text } } = await Tesseract.recognize(imageBuffer, 'eng');
        console.log('📝 OCR completed, text length:', text.length);
        console.log('📝 First 200 chars:', text.substring(0, 200));
        
        const parsedData = parseOcrText(text);
        console.log('🧾 Parsed data:', parsedData);

        if (parsedData.extractedDate) console.log("Extracted Date:", parsedData.extractedDate);

        const base64Image = `data:${req.file.mimetype};base64,${imageBuffer.toString('base64')}`;

        console.log('✅ OCR processing successful');
        res.json({
            success: true,
            extractedText: text,
            parsedData,
            imageData: base64Image
        });
    } catch (error) {
        console.error('❌ OCR error:', error);
        res.status(500).json({ message: 'Failed to process OCR image', error: error.message });
    }
};

exports.addExpense = async (req, res) => {
    const userId = req.user._id;

    try {
        const {
            icon, category, amount, date,
            receiptImage, ocrExtractedText, ocrParsedData, isOcrProcessed
        } = req.body;

        if (!category || !amount || !date) {
            return res.status(400).json({ message: "Category, amount, and date are required." });
        }

        const newExpense = new Expense({
            userId,
            icon,
            category,
            amount,
            date: new Date(date),
            receiptImage: receiptImage || null,
            ocrExtractedText: ocrExtractedText || null,
            ocrParsedData: ocrParsedData || null,
            isOcrProcessed: isOcrProcessed || false
        });

        await newExpense.save();
        res.status(201).json(newExpense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAllExpense = async (req, res) => {
    const userId = req.user._id;
    try {
        const expense = await Expense.find({ userId }).sort({ date: -1 });
        res.json(expense);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteExpense = async (req, res) => {
    try {
        await Expense.findByIdAndDelete(req.params.id);
        res.json({ message: "Expense deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.downloadExpenseExcel = async (req, res) => {
    const userId = req.user._id;
    try {
        const expense = await Expense.find({ userId }).sort({ date: -1 });
        const data = expense.map(item => ({
            Category: item.category,
            Amount: item.amount,
            Date: item.date,
            Merchant: item.ocrParsedData?.merchant || 'N/A',
            'OCR Processed': item.isOcrProcessed ? 'Yes' : 'No',
            'Extracted Text': item.ocrExtractedText || 'N/A'
        }));

        const wb = xlsx.utils.book_new();
        const ws = xlsx.utils.json_to_sheet(data);
        xlsx.utils.book_append_sheet(wb, ws, "Expense");
        xlsx.writeFile(wb, 'expense_details.xlsx');
        res.download('expense_details.xlsx');
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};