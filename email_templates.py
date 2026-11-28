def verification_email(name: str, verification_url: str):
    return f"""
    <html>
        <body style="font-family: Arial; background-color: #f4f4f4; padding: 30px;">
            <div style="max-width: 600px; margin: auto; background: white; padding: 30px; border-radius: 10px;">

                <h1 style="color: #1f4e79;">
                    Подтверждение электронной почты
                </h1>

                <p>Здравствуйте, {name}!</p>

                <p>Спасибо за регистрацию в Steel Lead Generator.</p>

                <p>Чтобы подтвердить свой email, нажмите кнопку ниже:</p>

                <a href="{verification_url}"
                   style="display: inline-block; padding: 12px 25px;
                   background: #1f4e79; color: white;
                   text-decoration: none; border-radius: 5px;">
                    пше Подтвердить email
                </a>

                <p>Ссылка действительна 30 минут.</p>

                <p style="color: gray; font-size: 12px;">
                    Если вы не регистрировались, просто проигнорируйте это письмо.
                </p>

            </div>
        </body>
    </html>
    """