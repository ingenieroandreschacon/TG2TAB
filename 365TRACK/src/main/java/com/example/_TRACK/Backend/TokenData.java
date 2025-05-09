package com.example._TRACK.Backend;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "TokenData")
@Data
public class TokenData {

    @Id
    private Long id;

    private String accessToken;
    private Integer expiresIn;
    private Integer refreshExpiresIn;
    private String tokenType;
    private Integer notBeforePolicy;
    private String scope;
}
