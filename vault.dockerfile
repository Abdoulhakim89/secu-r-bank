FROM alpine:3.19

RUN apk add --no-cache openssh sudo
RUN sed -i 's/#PasswordAuthentication yes/PasswordAuthentication yes/' /etc/ssh/sshd_config \
    && ssh-keygen -A

RUN adduser -D vaultuser \
    && echo "vaultuser:vault123" | chpasswd

RUN echo "vaultuser ALL=(ALL) NOPASSWD: /usr/bin/find" > /etc/sudoers.d/vault \
    && chmod 440 /etc/sudoers.d/vault

RUN mkdir -p /secrets \
    && printf "DB_USER=bank\nDB_PASSWORD=<real db password>\nDB_HOST=db\n" > /secrets/db.creds \
    && chmod 600 /secrets/db.creds \
    && chown root:root /secrets/db.creds

EXPOSE 22
CMD ["/usr/sbin/sshd", "-D"]

#docker build -t vuln/vault -f vault.dockerfile .
#docker run -d --name vault -p 2222:22 vuln/vault