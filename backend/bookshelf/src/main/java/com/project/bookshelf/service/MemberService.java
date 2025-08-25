package com.project.bookshelf.service;

import com.project.bookshelf.Entity.Member;
import com.project.bookshelf.Entity.MemberStatus;
import com.project.bookshelf.Entity.Role;
import com.project.bookshelf.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {
    
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Transactional
    public Member createMember(Member member) {
        if (memberRepository.existsByEmail(member.getEmail())) {
            throw new IllegalArgumentException("이메일이 이미 존재합니다: " + member.getEmail());
        }
        
        member.setMemberCode(generateMemberCode());
        member.setPassword(passwordEncoder.encode(member.getPassword()));
        member.setJoinDate(LocalDate.now());
        member.setStatus(MemberStatus.ACTIVE);
        
        if (member.getRole() == null) {
            member.setRole(Role.MEMBER);
        }
        
        return memberRepository.save(member);
    }
    
    private String generateMemberCode() {
        String code;
        do {
            code = "M" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        } while (memberRepository.existsByMemberCode(code));
        return code;
    }
    
    public Member getMemberById(Long id) {
        return memberRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("회원을 찾을 수 없습니다. ID: " + id));
    }
    
    public Member getMemberByEmail(String email) {
        return memberRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("회원을 찾을 수 없습니다. Email: " + email));
    }
    
    public Member findMemberByEmail(String email) {
        return memberRepository.findByEmail(email).orElse(null);
    }
    
    public Member getMemberByMemberCode(String memberCode) {
        return memberRepository.findByMemberCode(memberCode)
                .orElseThrow(() -> new IllegalArgumentException("회원을 찾을 수 없습니다. 회원코드: " + memberCode));
    }
    
    public List<Member> getAllMembers() {
        return memberRepository.findAll();
    }
    
    public List<Member> getMembersByStatus(MemberStatus status) {
        return memberRepository.findByStatus(status);
    }
    
    public List<Member> searchMembersByName(String name) {
        return memberRepository.findByNameContainingIgnoreCase(name);
    }
    
    @Transactional
    public Member updateMember(Long id, Member updatedMember) {
        Member member = getMemberById(id);
        
        if (updatedMember.getName() != null) {
            member.setName(updatedMember.getName());
        }
        if (updatedMember.getEmail() != null && !updatedMember.getEmail().equals(member.getEmail())) {
            if (memberRepository.existsByEmail(updatedMember.getEmail())) {
                throw new IllegalArgumentException("이메일이 이미 존재합니다: " + updatedMember.getEmail());
            }
            member.setEmail(updatedMember.getEmail());
        }
        if (updatedMember.getPassword() != null) {
            member.setPassword(passwordEncoder.encode(updatedMember.getPassword()));
        }
        if (updatedMember.getPhone() != null) {
            member.setPhone(updatedMember.getPhone());
        }
        if (updatedMember.getAddress() != null) {
            member.setAddress(updatedMember.getAddress());
        }
        if (updatedMember.getRole() != null) {
            member.setRole(updatedMember.getRole());
        }
        
        return memberRepository.save(member);
    }
    
    @Transactional
    public void updateMemberStatus(Long id, MemberStatus status) {
        Member member = getMemberById(id);
        member.setStatus(status);
        memberRepository.save(member);
    }
    
    @Transactional
    public void deleteMember(Long id) {
        Member member = getMemberById(id);
        if (!member.getLoans().isEmpty()) {
            throw new IllegalStateException("대출 기록이 있는 회원은 삭제할 수 없습니다.");
        }
        memberRepository.deleteById(id);
    }
    
    public boolean validatePassword(String email, String password) {
        Member member = getMemberByEmail(email);
        return passwordEncoder.matches(password, member.getPassword());
    }
    
    @Transactional
    public Member createGoogleMember(String email, String name) {
        if (memberRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("이메일이 이미 존재합니다: " + email);
        }
        
        Member member = new Member();
        member.setEmail(email);
        member.setName(name);
        member.setMemberCode(generateMemberCode());
        member.setPassword(passwordEncoder.encode(UUID.randomUUID().toString())); // 랜덤 패스워드
        member.setPhone(""); // 빈 값으로 설정
        member.setAddress(""); // 빈 값으로 설정
        member.setJoinDate(LocalDate.now());
        member.setStatus(MemberStatus.ACTIVE);
        member.setRole(Role.MEMBER);
        
        return memberRepository.save(member);
    }
}