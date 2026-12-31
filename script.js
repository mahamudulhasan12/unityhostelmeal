const predefinedMembers = [
            "জাহিরুল",
            "বিজয়",
            "মান্না",
            "শাকিল",
            "বিশাল",
            "আয়নুল",
            "পুলক",
            "মামুন",
            "দুলু",
            "মাহফুজ",
            "সাব্বির",
            "নাসিফ নুর",
            "আব্দুর রহমান",
            "মোল্লা",
            "মোমিন",
            "লাবিব",
            "আলামিন",
            "মিঠু",
            "রেজা-২",
            "তিয়াস",
            "নাহিদ",
            "নাফিস",
            "রাব্বি-২",
            "ফরহাদ",
            "আরাফাত",
            "রিফাত",
            "আরিফুল",
            "ফাহিম",
            "হামিম",
            "জয়",
            "ফারুক",
            "মারুফ",
            "রুপম",
            "নাঈম",
            "মাহমুদুল",
            "লক্ষিন্দ্র",
            "সাকিব",
            "রাদিব",
            "মমিনুল",
            "আলিফ",
            "দিনার",
            "অপুল",
            "হাবিব",
            "সিয়াদ",
            "রিয়াদ",
            "নাসিফ-২",
            "রেজা-১"
        ];
        function loadFromMongo() {
            if (localStorage.getItem('members') !== null) {
                return;
            }

            fetch("http://localhost:5000/members")
                .then(res => res.json())
                .then(data => {
                    if (data && data.length) {
                        members = data;
                        calculateMilRate();
                    }
                })
                .catch(() => { });

        }


        // প্রাথমিক ডেটা - প্রি-ডিফাইন্ড সদস্যরা লোড করুন
        let members = JSON.parse(localStorage.getItem('members')) || [];
        const GUEST_MEAL_RATE = 100;

        function syncMemberNames() {
            localStorage.setItem('memberNames', JSON.stringify(
                members.map(member => member.name).filter(name => name && name.trim())
            ));
        }

        function resetMembersPreservingNames() {
            const savedNames = JSON.parse(localStorage.getItem('memberNames') || 'null');
            const names = Array.isArray(savedNames)
                ? savedNames
                : members.map(member => member.name).filter(name => name && name.trim());

            members = names.map(name => ({
                name: name,
                fineMeals: 0,
                presentMeals: 0,
                presentExtra: 0,
                guestMeals: 0,
                deposit: 0,
                paid: false
            }));

            syncMemberNames();
        }

        // যদি লোকাল স্টোরেজে কোন ডেটা না থাকে, প্রি-ডিফাইন্ড সদস্য লোড করুন
        if (members.length === 0 && localStorage.getItem('memberNames') === null) {
            members = predefinedMembers.map(name => ({
                name: name,
                fineMeals: 0,
                presentMeals: 0,
                presentExtra: 0,
                guestMeals: 0,
                deposit: 0,
                paid: false
            }));
            saveAllData();
        } else if (members.length === 0 && localStorage.getItem('memberNames') !== null) {
            resetMembersPreservingNames();
        }

        let currentDate = new Date().toISOString().split('T')[0];

        // DOM এলিমেন্ট
        const dateInput = document.getElementById('date');
        const managerInput = document.getElementById('manager');
        const guestMealsInput = document.getElementById('guest-meals');
        const guestMealTotalDisplay = document.getElementById('guest-meal-total');
        const smallMarketInput = document.getElementById('small-market');
        const bigMarketInput = document.getElementById('big-market');
        const totalMealsInput = document.getElementById('total-meals');
        const milRateDisplay = document.getElementById('mil-rate');
        const tableBody = document.getElementById('table-body');
        const saveBtn = document.getElementById('save-btn');
        const addMemberBtn = document.getElementById('add-member-btn');
        const excelBtn = document.getElementById('excel-btn');
        const pdfBtn = document.getElementById('pdf-btn');
        const resetBtn = document.getElementById('reset-btn');
        const totalMembersSpan = document.getElementById('total-members');
        const summaryTotalPresentMealsSpan = document.getElementById('summary-total-present-meals');
        const summaryTotalFineMealsSpan = document.getElementById('summary-total-fine-meals');
        const summaryTotalGuestMealsSpan = document.getElementById('summary-total-guest-meals');
        const summaryTotalDepositSpan = document.getElementById('summary-total-deposit');
        const summaryTotalExpenseSpan = document.getElementById('summary-total-expense');
        const summaryPaidMembersSpan = document.getElementById('summary-paid-members');
        const summaryDueMembersSpan = document.getElementById('summary-due-members');
        const summaryTotalReturnSpan = document.getElementById('summary-total-return');
        const summaryTotalManagerSpan = document.getElementById('summary-total-manager');


        // প্রিন্ট ইনফো এলিমেন্ট
        const printInfo = document.getElementById('print-info');
        const printDate = document.getElementById('print-date');
        const printManager = document.getElementById('print-manager');
        const printSmallMarket = document.getElementById('print-small-market');
        const printBigMarket = document.getElementById('print-big-market');
        const printTotalMeals = document.getElementById('print-total-meals');
        const printMilRate = document.getElementById('print-mil-rate');

        // থিম সিস্টেম
        const themeButtons = document.querySelectorAll('.theme-btn');
        const body = document.body;

        // তারিখ সেট করুন
        dateInput.value = currentDate;

        // লোকাল স্টোরেজ থেকে মৌলিক তথ্য লোড করার ফাংশন
        function loadBasicInfoFromLocalStorage() {
            const savedDate = localStorage.getItem('basicInfo_date');
            const savedManager = localStorage.getItem('basicInfo_manager');
            const savedGuestMeals = localStorage.getItem('basicInfo_guestMeals');
            const savedSmallMarket = localStorage.getItem('basicInfo_smallMarket');
            const savedBigMarket = localStorage.getItem('basicInfo_bigMarket');
            const savedTotalMeals = localStorage.getItem('basicInfo_totalMeals');

            if (savedDate) dateInput.value = savedDate;
            if (savedManager) managerInput.value = savedManager;
            guestMealsInput.value = savedGuestMeals !== null
                ? savedGuestMeals
                : members.reduce((sum, member) => sum + (parseFloat(member.guestMeals) || 0), 0);
            if (savedSmallMarket) smallMarketInput.value = savedSmallMarket;
            if (savedBigMarket) bigMarketInput.value = savedBigMarket;
            if (savedTotalMeals) totalMealsInput.value = savedTotalMeals;

            // মিল রেট ক্যালকুলেশন করুন
            calculateMilRate();
        }

        // লোকাল স্টোরেজে মৌলিক তথ্য সেভ করার ফাংশন
        function saveBasicInfoToLocalStorage() {
            localStorage.setItem('basicInfo_date', dateInput.value);
            localStorage.setItem('basicInfo_manager', managerInput.value);
            localStorage.setItem('basicInfo_guestMeals', guestMealsInput.value);
            localStorage.setItem('basicInfo_smallMarket', smallMarketInput.value);
            localStorage.setItem('basicInfo_bigMarket', bigMarketInput.value);
            localStorage.setItem('basicInfo_totalMeals', totalMealsInput.value);
        }

        function getTotalGuestMeals() {
            return Math.max(0, parseFloat(guestMealsInput.value) || 0);
        }

        // থিম পরিবর্তন ফাংশন
        function changeTheme(themeName) {
            // সব থিম ক্লাস সরান
            body.classList.remove('theme-dark', 'theme-blue', 'theme-green', 'theme-purple');

            // নতুন থিম ক্লাস যোগ করুন
            if (themeName !== 'light') {
                body.classList.add(`theme-${themeName}`);
            }

            // সক্রিয় থিম বাটন আপডেট করুন
            themeButtons.forEach(btn => {
                if (btn.getAttribute('data-theme') === themeName) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            // লোকাল স্টোরেজে থিম সংরক্ষণ করুন
            localStorage.setItem('selectedTheme', themeName);
        }

        // থিম বাটনে ইভেন্ট যোগ করুন
        themeButtons.forEach(button => {
            button.addEventListener('click', () => {
                const theme = button.getAttribute('data-theme');
                changeTheme(theme);
            });
        });

        // লোকাল স্টোরেজ থেকে থিম লোড করুন
        const savedTheme = localStorage.getItem('selectedTheme') || 'light';
        changeTheme(savedTheme);

        // প্রিন্ট ইনফো আপডেট ফাংশন
        function updatePrintInfo() {
            const date = dateInput.value || '-';
            const manager = managerInput.value || '-';
            const smallMarket = smallMarketInput.value || '0';
            const bigMarket = bigMarketInput.value || '0';
            const totalMeals = totalMealsInput.value || '0';
            const milRate = milRateDisplay.textContent || '0.00';

            // তারিখ ফরম্যাট করুন
            const formattedDate = date !== '-' ? new Date(date).toLocaleDateString('en-GB') : '-';

            printDate.textContent = formattedDate;
            printManager.textContent = manager;
            printSmallMarket.textContent = smallMarket !== '0' ? `${parseInt(smallMarket).toLocaleString('en-US')} TK` : '-';
            printBigMarket.textContent = bigMarket !== '0' ? `${parseInt(bigMarket).toLocaleString('en-US')} TK` : '-';
            printTotalMeals.textContent = totalMeals !== '0' ? parseInt(totalMeals).toLocaleString('en-US') : '-';
            printMilRate.textContent = milRate !== '0.00' ? `${parseFloat(milRate).toFixed(2)} TK` : '-';

            // যদি কোনো ডেটা থাকে তবে প্রিন্ট ইনফো দেখান
            if (date !== '-' || manager !== '-' || smallMarket !== '0' || bigMarket !== '0' || totalMeals !== '0') {
                printInfo.classList.add('show');
            } else {
                printInfo.classList.remove('show');
            }
        }

        // মিল রেট ক্যালকুলেশন
        function calculateMilRate() {
            const smallMarket = parseFloat(smallMarketInput.value) || 0;
            const bigMarket = parseFloat(bigMarketInput.value) || 0;
            const totalMeals = parseFloat(totalMealsInput.value) || 0;
            const totalGuestMeals = getTotalGuestMeals();
            const guestMealExpense = totalGuestMeals * GUEST_MEAL_RATE;
            guestMealTotalDisplay.textContent = guestMealExpense.toFixed(2) + ' টাকা';

            const milRate = totalMeals > 0
                ? Math.max(0, smallMarket + bigMarket - guestMealExpense) / totalMeals
                : 0;
            milRateDisplay.textContent = milRate.toFixed(2) + ' TK';

            // মিল রেট পরিবর্তন হলে টেবিল আপডেট করুন
            updateTable();
            // প্রিন্ট ইনফো আপডেট করুন
            updatePrintInfo();
        }

        // ইভেন্ট লিসেনার যোগ করুন
        dateInput.addEventListener('input', () => {
            saveBasicInfoToLocalStorage();
            updatePrintInfo();
        });

        managerInput.addEventListener('input', () => {
            saveBasicInfoToLocalStorage();
            updatePrintInfo();
        });

        guestMealsInput.addEventListener('input', () => {
            saveBasicInfoToLocalStorage();
            calculateMilRate();
        });

        smallMarketInput.addEventListener('input', () => {
            saveBasicInfoToLocalStorage();
            calculateMilRate();
        });

        bigMarketInput.addEventListener('input', () => {
            saveBasicInfoToLocalStorage();
            calculateMilRate();
        });

        totalMealsInput.addEventListener('input', () => {
            saveBasicInfoToLocalStorage();
            calculateMilRate();
        });

        // টেবিল আপডেট ফাংশন
        function updateTable() {
            tableBody.innerHTML = '';
            let totalReturnAmount = 0;
            let totalManagerGets = 0;
            let totalPresentMeals = 0;
            let totalFineMeals = 0;
            let totalDeposit = 0;
            let totalExpense = 0;
            let paidMembers = 0;
            let dueMembers = 0;

            members.forEach((member, index) => {
                const fineMeals = member.fineMeals || 0;
                const presentMeals = member.presentMeals || 0;
                const presentExtra = member.presentExtra || 0;
                const guestMeals = member.guestMeals || 0;
                const deposit = member.deposit || 0;
                const paid = member.paid || false;
                const milRate = parseFloat(milRateDisplay.textContent) || 0;

                // মোট ব্যয়িত মিল = প্রেজেন্ট মিল + জরিমানা মিল
                const totalConsumedMeals = presentMeals + fineMeals;

                // মিল খরচ = (প্রেজেন্ট মিল + জরিমানা মিল) × মিল রেট
                const mealExpense = totalConsumedMeals * milRate;

                // গেস্ট মিল খরচ সংশ্লিষ্ট সদস্যের ব্যয়েও যোগ হবে
                const guestExpense = guestMeals * GUEST_MEAL_RATE;
                const expense = mealExpense + guestExpense + presentExtra;

                const returnAmount = Math.max(0, deposit - expense);
                const managerGets = Math.max(0, expense - deposit);
                totalReturnAmount += returnAmount;
                totalManagerGets += managerGets;


                // হাইলাইট কন্ডিশন চেক করুন
                const shouldHighlight = managerGets > 0;

                totalPresentMeals += presentMeals;
                totalFineMeals += fineMeals;
                totalDeposit += deposit;
                totalExpense += expense;

                if (paid) {
                    paidMembers++;
                } else {
                    dueMembers++;
                }

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td class="name-cell editable ${shouldHighlight ? 'highlight-name' : ''}" data-index="${index}" data-field="name">${member.name || 'নতুন সদস্য'}</td>
                    <td class="number-cell editable fine-cell" data-index="${index}" data-field="fineMeals">${fineMeals}</td>
                    <td class="number-cell editable" data-index="${index}" data-field="presentMeals">${presentMeals}</td>
                    <td class="number-cell editable" data-index="${index}" data-field="presentExtra">${presentExtra}</td>
                    <td class="number-cell editable" data-index="${index}" data-field="guestMeals">${guestMeals}</td>
                    <td class="number-cell">${totalConsumedMeals}</td>
                    <td class="number-cell editable" data-index="${index}" data-field="deposit">${deposit}</td>
                    <td class="number-cell">${expense.toFixed(2)}</td>
                    <td class="number-cell return-cell">${returnAmount.toFixed(2)}</td>
                    <td class="number-cell">${managerGets.toFixed(2)}</td>
                    <td class="number-cell">
                        <span class="paid-indicator ${paid ? 'paid' : ''}" data-index="${index}"></span>
                        ${paid ? 'পরিশোধিত' : 'বকেয়া'}
                    </td>
                    <td class="number-cell">
                        <button class="delete-btn" data-index="${index}">ডিলিট</button>
                    </td>
                `;
                tableBody.appendChild(row);

            });

            // সারাংশ আপডেট করুন
            totalMembersSpan.textContent = members.length;
            summaryTotalPresentMealsSpan.textContent = totalPresentMeals;
            summaryTotalFineMealsSpan.textContent = totalFineMeals;
            summaryTotalGuestMealsSpan.textContent = getTotalGuestMeals();
            summaryTotalDepositSpan.textContent = totalDeposit.toFixed(2);
            summaryTotalExpenseSpan.textContent = totalExpense.toFixed(2);
            summaryPaidMembersSpan.textContent = paidMembers;
            summaryDueMembersSpan.textContent = dueMembers;
            summaryTotalReturnSpan.textContent = totalReturnAmount.toFixed(2);
            summaryTotalManagerSpan.textContent = totalManagerGets.toFixed(2);

        }






        // ইডিটেবল সেল ক্লিক ইভেন্ট
        tableBody.addEventListener('click', (e) => {
            if (e.target.classList.contains('editable')) {
                const index = e.target.getAttribute('data-index');
                const field = e.target.getAttribute('data-field');
                const currentValue = e.target.textContent;

                // যদি নাম ফিল্ড হয়
                if (field === 'name') {
                    const newName = prompt('নাম লিখুন:', currentValue);
                    if (newName !== null && newName.trim() !== '') {
                        members[index][field] = newName.trim();
                        updateTable();
                        saveAllData();
                        syncMemberNames();
                    }
                }
                // যদি সংখ্যাসূচক ফিল্ড হয়
                else {
                    const newValue = prompt('মান লিখুন:', currentValue);
                    if (newValue !== null) {
                        const numValue = parseFloat(newValue) || 0;
                        members[index][field] = numValue;
                        if (field === 'guestMeals') {
                            calculateMilRate();
                        } else {
                            updateTable();
                        }
                        saveAllData();
                    }
                }
            }

            // পরিশোধ স্ট্যাটাস টগল করুন
            if (e.target.classList.contains('paid-indicator')) {
                const index = e.target.getAttribute('data-index');
                members[index].paid = !members[index].paid;


                saveAllData();


                updateTable();

            }

            // ডিলিট বাটন
            if (e.target.classList.contains('delete-btn')) {
                const index = e.target.getAttribute('data-index');
                if (confirm('আপনি কি এই সদস্যকে ডিলিট করতে চান?')) {
                    members.splice(index, 1);
                    updateTable();
                    saveAllData();
                    syncMemberNames();
                }
            }
        });

        // নতুন সদস্য যোগ করুন
        addMemberBtn.addEventListener('click', () => {
            const newName = prompt('নতুন সদস্যের নাম লিখুন:');
            if (newName !== null && newName.trim() !== '') {
                members.push({
                    name: newName.trim(),
                    fineMeals: 0,
                    presentMeals: 0,
                    presentExtra: 0,
                    guestMeals: 0,
                    deposit: 0,
                    paid: false
                });
                updateTable();
                saveAllData();
                syncMemberNames();
            }
        });

        // ডেটা সেভ করুন
        saveBtn.addEventListener('click', () => {
            saveAllData();
            saveBasicInfoToLocalStorage();
            alert('ডেটা সফলভাবে সেভ হয়েছে!');
        });

        // এক্সেল ডাউনলোড
        excelBtn.addEventListener('click', () => {
            // মিল রেট পান
            const milRate = parseFloat(milRateDisplay.textContent.replace('TK', '')) || 0;
            const totalGuestMeals = getTotalGuestMeals();

            // এক্সেল ডেটা প্রস্তুত করুন
            const excelData = [
                ['মিলের হিসাব রিপোর্ট'],
                ['তারিখ:', dateInput.value || '-'],
                ['ম্যানেজার:', managerInput.value || '-'],
                ['গেস্ট মিল সংখ্যা:', totalGuestMeals],
                ['গেস্ট মিলের মোট টাকা:', (totalGuestMeals * GUEST_MEAL_RATE).toFixed(2)],
                ['ছোট বাজার:', smallMarketInput.value || '0'],
                ['বড় বাজার:', bigMarketInput.value || '0'],
                ['মোট মিল:', totalMealsInput.value || '0'],
                ['মিল রেট:', milRate.toFixed(2)],
                [], // খালি সারি
                ['নাম', 'জরিমানা মিল', 'প্রেজেন্ট মিল', 'ধার/এক্সট্রা (৳)', 'গেস্ট মিল', 'মোট ব্যয়িত মিল', 'জমা টাকা', 'ব্যয় টাকা', 'ফেরত টাকা', 'ম্যানেজার পাবে', 'পরিশোধ স্ট্যাটাস']
            ];

            // সদস্য ডেটা যোগ করুন
            members.forEach(member => {
                const fineMeals = member.fineMeals || 0;
                const presentMeals = member.presentMeals || 0;
                const presentExtra = member.presentExtra || 0;
                const guestMeals = member.guestMeals || 0;
                const deposit = member.deposit || 0;
                const paid = member.paid ? 'পরিশোধিত' : 'বকেয়া';

                // মোট ব্যয়িত মিল = প্রেজেন্ট মিল + জরিমানা মিল
                const totalConsumedMeals = presentMeals + fineMeals;

                // মিল খরচ = (প্রেজেন্ট মিল + জরিমানা মিল) × মিল রেট
                const mealExpense = totalConsumedMeals * milRate;

                const guestExpense = guestMeals * GUEST_MEAL_RATE;
                const expense = mealExpense + guestExpense + presentExtra;
                const returnAmount = Math.max(0, deposit - expense);
                const managerGets = Math.max(0, expense - deposit);

                excelData.push([
                    member.name,
                    fineMeals,
                    presentMeals,
                    presentExtra,
                    guestMeals,
                    totalConsumedMeals,
                    deposit,
                    expense.toFixed(2),
                    returnAmount.toFixed(2),
                    managerGets.toFixed(2),
                    paid
                ]);
            });

            // ওয়ার্কবুক তৈরি করুন
            const ws = XLSX.utils.aoa_to_sheet(excelData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "মিলের হিসাব");

            // এক্সেল ফাইল ডাউনলোড করুন
            const fileName = `mil_hisab_${dateInput.value || 'report'}.xlsx`;
            XLSX.writeFile(wb, fileName);
        });

        // PDF প্রিন্ট
        pdfBtn.addEventListener('click', () => {
            // প্রিন্ট ইনফো আপডেট করুন
            updatePrintInfo();

            // প্রিন্ট ডায়ালগ খুলুন
            window.print();
        });

        // রিসেট বাটন
        resetBtn.addEventListener('click', () => {
            if (confirm('আপনি কি নিশ্চিত যে আপনি সব ডেটা রিসেট করতে চান? এটি পূর্বের সব ডেটা মুছে ফেলবে।')) {
                resetMembersPreservingNames();

                // ইনপুট ফিল্ড রিসেট করুন
                dateInput.value = currentDate;
                managerInput.value = '';
                guestMealsInput.value = '';
                smallMarketInput.value = '';
                bigMarketInput.value = '';
                totalMealsInput.value = '';

                // লোকাল স্টোরেজ আপডেট করুন
                saveAllData();

                // মৌলিক তথ্য লোকাল স্টোরেজ থেকে ডিলিট করুন
                localStorage.removeItem('basicInfo_date');
                localStorage.removeItem('basicInfo_manager');
                localStorage.removeItem('basicInfo_guestMeals');
                localStorage.removeItem('basicInfo_smallMarket');
                localStorage.removeItem('basicInfo_bigMarket');
                localStorage.removeItem('basicInfo_totalMeals');

                // টেবিল আপডেট করুন
                updateTable();


                // মিল রেট রিসেট করুন
                milRateDisplay.textContent = '0.00';

                // প্রিন্ট ইনফো লুকান
                printInfo.classList.remove('show');

                alert('ডেটা রিসেট করা হয়েছে!');
            }
        });

        // প্রাথমিক টেবিল আপডেট
        updateTable();
        updatePrintInfo();
        loadBasicInfoFromLocalStorage();
        /************ PUBLIC LOCK ************/



        function saveAllData() {

            // LocalStorage এ save
            syncMemberNames();
            localStorage.setItem('members', JSON.stringify(members));

            // 👉 MongoDB তে পাঠাবে
            fetch("http://localhost:5000/saveMembers", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(members)
            }).catch(() => { });

        }


        setTimeout(loadFromMongo, 300);
        // ==================== ইতিহাস সংরক্ষণ এবং দেখার সিস্টেম ====================

        // ইতিহাস সংরক্ষণের জন্য অ্যারে
        let historyData = JSON.parse(localStorage.getItem('millHistory')) || [];

        // বর্তমান স্টেট সংরক্ষণের ফাংশন
        function saveToHistory() {
            // বর্তমান তথ্য সংগ্রহ করুন
            const currentState = {
                id: Date.now(),
                timestamp: new Date().toISOString(),
                date: dateInput.value || '',
                manager: managerInput.value || '',
                guestMeals: getTotalGuestMeals(),
                smallMarket: parseFloat(smallMarketInput.value) || 0,
                bigMarket: parseFloat(bigMarketInput.value) || 0,
                totalMeals: parseFloat(totalMealsInput.value) || 0,
                milRate: parseFloat(milRateDisplay.textContent) || 0,
                members: JSON.parse(JSON.stringify(members)) // Deep copy of members
            };

            // ইতিহাসে যোগ করুন (নতুনটি শুরুতে রাখছি)
            historyData.unshift(currentState);

            // সর্বোচ্চ ৫০টি ইতিহাস রাখা (অতিরিক্ত বাঁধাই এড়াতে)
            if (historyData.length > 50) {
                historyData = historyData.slice(0, 50);
            }

            // লোকাল স্টোরেজে সংরক্ষণ করুন
            localStorage.setItem('millHistory', JSON.stringify(historyData));
        }

        // ইতিহাস দেখা বাটন ও মোডাল তৈরি
        function createHistoryModal() {
            // মোডাল HTML তৈরি
            const modalHTML = `
        <div id="historyModal" class="modal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h2>📜 ইতিহাস <span id="historyCount" class="history-count">0</span></h2>
                <div class="history-actions">
                    <button id="clearAllHistoryBtn" class="clear-history-btn">সমস্ত ইতিহাস মুছুন</button>
                </div>
                <div id="historyList"></div>
            </div>
        </div>
    `;

            // বডিতে মোডাল যোগ করুন (যদি না থাকে)
            if (!document.getElementById('historyModal')) {
                document.body.insertAdjacentHTML('beforeend', modalHTML);
            }

            // মোডাল এলিমেন্টস
            const modal = document.getElementById('historyModal');
            const closeBtn = document.querySelector('.close-modal');
            const clearAllBtn = document.getElementById('clearAllHistoryBtn');

            // ক্লোজ বাটন
            if (closeBtn) {
                closeBtn.onclick = function () {
                    modal.style.display = 'none';
                };
            }

            // বাইরে ক্লিক করলেও বন্ধ
            window.onclick = function (event) {
                if (event.target == modal) {
                    modal.style.display = 'none';
                }
            };

            // সব ইতিহাস মুছুন
            if (clearAllBtn) {
                clearAllBtn.onclick = function () {
                    if (confirm('আপনি কি নিশ্চিত যে আপনি সমস্ত ইতিহাস মুছে ফেলতে চান? এটি পুনরুদ্ধার করা যাবে না।')) {
                        historyData = [];
                        localStorage.setItem('millHistory', JSON.stringify(historyData));
                        displayHistoryList();
                        document.getElementById('historyCount').textContent = '0';
                        alert('সমস্ত ইতিহাস মুছে ফেলা হয়েছে!');
                    }
                };
            }
        }

        // ইতিহাস লিস্ট দেখানো
        function displayHistoryList() {
            const historyListDiv = document.getElementById('historyList');
            const historyCountSpan = document.getElementById('historyCount');

            if (!historyListDiv) return;

            historyCountSpan.textContent = historyData.length;

            if (historyData.length === 0) {
                historyListDiv.innerHTML = '<div class="no-history">📭 কোনো ইতিহাস পাওয়া যায়নি</div>';
                return;
            }

            let html = '';
            historyData.forEach((history, index) => {
                const dateObj = new Date(history.timestamp);
                const formattedDate = dateObj.toLocaleDateString('bn-BD');
                const formattedTime = dateObj.toLocaleTimeString('bn-BD');

                // মোট জমা ও ব্যয় হিসাব
                let totalDeposit = 0;
                let totalExpense = 0;
                let totalManagerGets = 0;
                let totalGuestMeals = 0;

                if (history.members) {
                    history.members.forEach(member => {
                        const fineMeals = member.fineMeals || 0;
                        const presentMeals = member.presentMeals || 0;
                        const presentExtra = member.presentExtra || 0;
                        const guestMeals = member.guestMeals || 0;
                        const deposit = member.deposit || 0;

                        const totalConsumedMeals = presentMeals + fineMeals;
                        const mealExpense = totalConsumedMeals * (history.milRate || 0);
                        const guestExpense = guestMeals * GUEST_MEAL_RATE;
                        const expense = mealExpense + guestExpense + presentExtra;

                        totalDeposit += deposit;
                        totalExpense += expense;
                        totalManagerGets += Math.max(0, expense - deposit);
                        totalGuestMeals += guestMeals;
                    });
                }

                html += `
            <div class="history-entry">
                <div class="history-header" onclick="toggleHistoryDetails(${index})">
                    <span>📌 ${formattedDate} - ${formattedTime}</span>
                    <span class="history-time">${history.manager || 'ম্যানেজার নেই'} | মোট বকেয়া: ${totalManagerGets.toFixed(2)} TK</span>
                </div>
                <div id="history-details-${index}" class="history-details">
                    <div class="history-summary">
                        <p><strong>তারিখ:</strong> ${history.date || '-'}</p>
                        <p><strong>ম্যানেজার:</strong> ${history.manager || '-'}</p>
                        <p><strong>গেস্ট মিল সংখ্যা:</strong> ${history.guestMeals ?? totalGuestMeals}</p>
                        <p><strong>গেস্ট মিলের মোট টাকা:</strong> ${((history.guestMeals ?? totalGuestMeals) * GUEST_MEAL_RATE).toFixed(2)} TK</p>
                        <p><strong>ছোট বাজার:</strong> ${history.smallMarket} TK</p>
                        <p><strong>বড় বাজার:</strong> ${history.bigMarket} TK</p>
                        <p><strong>মোট মিল:</strong> ${history.totalMeals}</p>
                        <p><strong>মিল রেট:</strong> ${history.milRate.toFixed(2)} TK</p>
                        <p><strong>মোট সদস্য:</strong> ${history.members ? history.members.length : 0}</p>
                        <p><strong>মোট জমা:</strong> ${totalDeposit.toFixed(2)} TK</p>
                        <p><strong>মোট ব্যয়:</strong> ${totalExpense.toFixed(2)} TK</p>
                        <p><strong>মোট ফেরত/বকেয়া:</strong> ${Math.abs(totalManagerGets).toFixed(2)} TK</p>
                    </div>
                    <table class="history-table">
                        <thead>
                            <tr>
                                <th>নাম</th>
                                <th>জরিমানা মিল</th>
                                <th>প্রেজেন্ট মিল</th>
                                <th>ধার/এক্সট্রা</th>
                                <th>গেস্ট মিল</th>
                                <th>মোট মিল</th>
                                <th>জমা</th>
                                <th>ব্যয়</th>
                                <th>ফেরত/পাবে</th>
                            </tr>
                        </thead>
                        <tbody>
        `;

                if (history.members) {
                    history.members.forEach(member => {
                        const fineMeals = member.fineMeals || 0;
                        const presentMeals = member.presentMeals || 0;
                        const presentExtra = member.presentExtra || 0;
                        const guestMeals = member.guestMeals || 0;
                        const deposit = member.deposit || 0;

                        const totalConsumedMeals = presentMeals + fineMeals;
                        const mealExpense = totalConsumedMeals * (history.milRate || 0);
                        const guestExpense = guestMeals * GUEST_MEAL_RATE;
                        const expense = mealExpense + guestExpense + presentExtra;
                        const returnAmount = Math.max(0, deposit - expense);
                        const managerGets = Math.max(0, expense - deposit);

                        html += `
                    <tr>
                        <td>${member.name || '-'}</td>
                        <td>${fineMeals}</td>
                        <td>${presentMeals}</td>
                        <td>${presentExtra}</td>
                        <td>${guestMeals}</td>
                        <td>${totalConsumedMeals}</td>
                        <td>${deposit}</td>
                        <td>${expense.toFixed(2)}</td>
                        <td>${(returnAmount > 0 ? 'ফেরত: ' + returnAmount.toFixed(2) : 'পাবে: ' + managerGets.toFixed(2))}</td>
                    </tr>
                `;
                    });
                }

                html += `
                        </tbody>
                    </table>
                    <div style="margin-top: 10px; text-align: right;">
                        <button onclick="restoreHistory(${index})" style="background-color: var(--success-color); color: white; padding: 5px 10px; border: none; border-radius: 3px; cursor: pointer;">↺ এই অবস্থায় ফেরান</button>
                    </div>
                </div>
            </div>
        `;
            });

            historyListDiv.innerHTML = html;
        }

        // ইতিহাসের ডিটেইলস টগল করার ফাংশন
        window.toggleHistoryDetails = function (index) {
            const detailsDiv = document.getElementById(`history-details-${index}`);
            if (detailsDiv) {
                detailsDiv.classList.toggle('show');
            }
        };

        // ইতিহাস থেকে অবস্থা পুনরুদ্ধার
        window.restoreHistory = function (index) {
            const history = historyData[index];
            if (!history) return;

            if (confirm('আপনি কি এই ইতিহাসের অবস্থায় ফিরে যেতে চান? বর্তমান ডেটা হারিয়ে যাবে!')) {
                // বর্তমান অবস্থা ইতিহাসে সংরক্ষণ করবেন কিনা জিজ্ঞেস করুন
                if (confirm('বর্তমান অবস্থাও কি ইতিহাসে সংরক্ষণ করতে চান?')) {
                    saveToHistory();
                }

                // ইতিহাস থেকে ডেটা পুনরুদ্ধার
                dateInput.value = history.date || '';
                managerInput.value = history.manager || '';
                guestMealsInput.value = history.guestMeals ?? history.members?.reduce((sum, member) => sum + (parseFloat(member.guestMeals) || 0), 0) ?? 0;
                smallMarketInput.value = history.smallMarket || '';
                bigMarketInput.value = history.bigMarket || '';
                totalMealsInput.value = history.totalMeals || '';

                // সদস্য ডেটা পুনরুদ্ধার
                if (history.members) {
                    members = JSON.parse(JSON.stringify(history.members));
                    saveAllData();
                }

                // মিল রেট আপডেট
                calculateMilRate();

                // টেবিল আপডেট
                updateTable();

                // মৌলিক তথ্য সেভ
                saveBasicInfoToLocalStorage();

                // মোডাল বন্ধ করুন
                const modal = document.getElementById('historyModal');
                if (modal) modal.style.display = 'none';

                alert('ইতিহাসের অবস্থায় ফিরিয়ে নেওয়া হয়েছে!');
            }
        };

        // ইতিহাস দেখানোর বাটন
        document.getElementById('history-btn')?.addEventListener('click', function () {
            createHistoryModal();
            displayHistoryList();
            const modal = document.getElementById('historyModal');
            if (modal) modal.style.display = 'block';
        });

        // ==================== ইতিহাস সংরক্ষণের ট্রিগার পয়েন্টস ====================

        // যখন ডেটা সেভ হয় তখন ইতিহাস সংরক্ষণ
        const originalSaveAllData = saveAllData;
        window.saveAllData = function () {
            originalSaveAllData();
            saveToHistory(); // প্রতিটি সেভে ইতিহাস সংরক্ষণ
        };

        // যখন রিসেট হয়
        const originalResetBtnClick = resetBtn.onclick;
        resetBtn.onclick = function () {
            if (confirm('আপনি কি নিশ্চিত যে আপনি সব ডেটা রিসেট করতে চান? এটি পূর্বের সব ডেটা মুছে ফেলবে।')) {
                saveToHistory(); // রিসেটের আগে ইতিহাস সংরক্ষণ

                resetMembersPreservingNames();

                dateInput.value = currentDate;
                managerInput.value = '';
                guestMealsInput.value = '';
                smallMarketInput.value = '';
                bigMarketInput.value = '';
                totalMealsInput.value = '';

                saveAllData();

                localStorage.removeItem('basicInfo_date');
                localStorage.removeItem('basicInfo_manager');
                localStorage.removeItem('basicInfo_guestMeals');
                localStorage.removeItem('basicInfo_smallMarket');
                localStorage.removeItem('basicInfo_bigMarket');
                localStorage.removeItem('basicInfo_totalMeals');

                updateTable();
                milRateDisplay.textContent = '0.00';
                printInfo.classList.remove('show');

                alert('ডেটা রিসেট করা হয়েছে!');
            }
        };

        // যখন নতুন সদস্য যোগ হয়
        const originalAddMember = addMemberBtn.onclick;
        addMemberBtn.onclick = function () {
            const newName = prompt('নতুন সদস্যের নাম লিখুন:');
            if (newName !== null && newName.trim() !== '') {
                saveToHistory(); // পরিবর্তনের আগে ইতিহাস সংরক্ষণ
                members.push({
                    name: newName.trim(),
                    fineMeals: 0,
                    presentMeals: 0,
                    presentExtra: 0,
                    guestMeals: 0,
                    deposit: 0,
                    paid: false
                });
                updateTable();
                saveAllData();
            }
        };

        // ইতিহাস লোড করুন পেজ লোড হলে
        function loadHistory() {
            const savedHistory = localStorage.getItem('millHistory');
            if (savedHistory) {
                historyData = JSON.parse(savedHistory);
            }
        }

        // পেজ লোডের সময় ইতিহাস লোড করুন
        loadHistory();
