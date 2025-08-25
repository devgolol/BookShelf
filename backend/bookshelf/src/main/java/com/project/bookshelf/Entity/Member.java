package com.project.bookshelf.Entity;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;


import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "members")
@Getter
@Setter
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // === 로그인 정보 ===
    @Column(nullable = false, unique = true, length = 100)  // 이메일은 유니크, 로그인 ID로 사용
    private String email;

    @Column(nullable = false, length = 255)  // 암호화된 비밀번호 저장 (BCrypt 등)
    private String password;

    // === 개인정보 ===
    @Column(nullable = false, length = 50)
    private String name;  // 회원 이름

    @Column(nullable = false, unique = true, length = 20)
    private String memberCode;  // 회원 고유 코드

    @Column(length = 20)
    private String phone;  // 전화번호 (선택사항)

    @Column(length = 255)
    private String address;  // 주소

    // === 가입 및 상태 정보 ===
    @Column(nullable = false)
    private LocalDate joinDate;  // 가입일

    @Enumerated(EnumType.STRING)  // 문자열로 DB 저장
    @Column(nullable = false)
    private MemberStatus status;  // 회원 상태 (ACTIVE, SUSPENDED, INACTIVE)

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;  // 권한 (USER, ADMIN)

    // === 연관관계 ===
    @OneToMany(mappedBy = "member", cascade = CascadeType.ALL, orphanRemoval = true)
    // mappedBy = "member": Loan 엔티티의 member 필드가 연관관계의 주인
    // cascade: 회원 삭제 시 해당 회원의 모든 대출 기록도 삭제
    // orphanRemoval: 회원에서 제거된 대출 기록은 자동 삭제
    private List<Loan> loans = new ArrayList<>();

    // === 생성자 ===
    public Member() {
        this.joinDate = LocalDate.now();
        this.status = MemberStatus.ACTIVE;
        this.role = Role.MEMBER;
    }

    public Member(String email, String password, String name) {
        this();
        this.email = email;
        this.password = password;  // 실제로는 암호화해서 저장해야 함
        this.name = name;
    }

    // 전체 정보를 받는 생성자
    public Member(String email, String password, String name, String phone) {
        this(email, password, name);  // 위 생성자 호출
        this.phone = phone;
    }

    // === 비즈니스 로직 메서드 ===
    
    // 현재 대출중인 책의 개수
    public int getCurrentLoanCount() {
        return (int) loans.stream()
                .filter(loan -> loan.getStatus() == LoanStatus.BORROWED)  // 대출중인 것만
                .count();
    }
    
    // 대출 가능 여부 확인 (최대 5권까지)
    public boolean canBorrow() {
        return getCurrentLoanCount() < 5 && status == MemberStatus.ACTIVE;
    }
    
    // 연체 중인 책이 있는지 확인
    public boolean hasOverdueLoans() {
        return loans.stream()
                .anyMatch(loan -> loan.isOverdue());
    }
    
    // 총 연체료 계산
    public int getTotalFine() {
        return loans.stream()
                .filter(loan -> loan.getFine() != null)  // null 체크
                .mapToInt(Loan::getFine)
                .sum();
    }
    
    // 회원 정지 처리
    public void suspend() {
        this.status = MemberStatus.SUSPENDED;
    }
    
    // 회원 정지 해제
    public void activate() {
        this.status = MemberStatus.ACTIVE;
    }
    
    // 관리자 권한 부여
    public void promoteToAdmin() {
        this.role = Role.ADMIN;
    }
    
    // 일반 회원으로 권한 변경
    public void demoteToMember() {
        this.role = Role.MEMBER;
    }
    
    // === Spring Security용 메서드들 (나중에 사용) ===
    
    // 계정이 활성 상태인지
    public boolean isAccountActive() {
        return this.status == MemberStatus.ACTIVE;
    }
    
    // 관리자인지 확인
    public boolean isAdmin() {
        return this.role == Role.ADMIN;
    }
}