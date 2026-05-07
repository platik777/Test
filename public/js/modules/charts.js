export function renderChart(feedbacks) {
    console.log('Создание графика...');

    const chartContainer = document.getElementById('ratings-chart-container');
    if (!chartContainer) {
        console.error('Контейнер графика не найден!');
        return null;
    }

    if (typeof Chart === 'undefined') {
        console.error('Chart.js не загружен!');
        chartContainer.innerHTML = '<p class="error">Библиотека графиков не загружена</p>';
        return null;
    }

    chartContainer.innerHTML = '<canvas id="ratingsChart"></canvas>';

    const ctx = document.getElementById('ratingsChart').getContext('2d');

    const ratingsCount = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    feedbacks.forEach(feedback => {
        const rating = parseInt(feedback.rating);
        if (!isNaN(rating) && rating >= 1 && rating <= 5) {
            ratingsCount[rating]++;
        }
    });

    console.log('Распределение оценок:', ratingsCount);

    try {
        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐'],
                datasets: [{
                    label: 'Количество отзывов',
                    data: [
                        ratingsCount[1] || 0,
                        ratingsCount[2] || 0,
                        ratingsCount[3] || 0,
                        ratingsCount[4] || 0,
                        ratingsCount[5] || 0
                    ],
                    backgroundColor: [
                        '#e74c3c',
                        '#e67e22',
                        '#f1c40f',
                        '#2ecc71',
                        '#3498db'
                    ],
                    borderColor: [
                        '#c0392b',
                        '#d35400',
                        '#f39c12',
                        '#27ae60',
                        '#2980b9'
                    ],
                    borderWidth: 1,
                    borderRadius: 5,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: '#2c3e50',
                            font: {
                                family: "'Roboto', sans-serif",
                                size: 12
                            },
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: '#34495e',
                        titleColor: '#ecf0f1',
                        bodyColor: '#ecf0f1',
                        padding: 10,
                        cornerRadius: 5,
                        callbacks: {
                            label: function(context) {
                                return `Отзывов: ${context.raw}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#7f8c8d',
                            stepSize: 1,
                            precision: 0
                        },
                        grid: {
                            color: '#ecf0f1',
                            drawBorder: false
                        }
                    },
                    x: {
                        ticks: {
                            color: '#7f8c8d',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            display: false
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeOutQuart'
                }
            }
        });

        console.log('График создан успешно');
        return chart;

    } catch (error) {
        console.error('Ошибка создания графика:', error);
        chartContainer.innerHTML = `
            <div class="chart-error" style="
                padding: 20px;
                background: #fee;
                border-radius: 5px;
                color: #c0392b;
                text-align: center;
            ">
                <p style="margin: 0 0 10px 0; font-weight: bold;">Ошибка при создании графика</p>
                <p style="margin: 0; font-size: 0.9em;">${error.message}</p>
            </div>
        `;
        return null;
    }
}

export function updateChart(feedbacks) {
    console.log('Обновление графика (устаревший метод)');
    const existingChart = Chart.getChart('ratingsChart');
    if (existingChart) {
        existingChart.destroy();
    }
    return renderChart(feedbacks);
}