export function formatDateWithMoment(dateString) {
    if (typeof moment === 'undefined') {
        console.warn('Moment.js не подключен, используем стандартное форматирование');
        return formatDateDefault(dateString);
    }

    moment.locale('ru');

    const date = moment(dateString);
    const now = moment();

    if (date.isSame(now, 'day')) {
        return `сегодня в ${date.format('HH:mm')}`;
    }

    if (date.isSame(now.clone().subtract(1, 'days'), 'day')) {
        return `вчера в ${date.format('HH:mm')}`;
    }

    if (date.isAfter(now.clone().subtract(7, 'days'))) {
        return date.format('dddd [в] HH:mm');
    }

    return date.format('D MMMM YYYY [в] HH:mm');
}

function formatDateDefault(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}