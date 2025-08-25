package com.project.bookshelf.dto;

import com.project.bookshelf.Entity.MemberStatus;
import com.project.bookshelf.Entity.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MemberDTO {
    private Long id;
    private String email;
    private String name;
    private String memberCode;
    private String phone;
    private String address;
    private LocalDate joinDate;
    private MemberStatus status;
    private Role role;
    private Integer currentLoanCount;
}